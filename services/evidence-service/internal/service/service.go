package service

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"time"

	"github.com/aegis-os/platform/services/evidence-service/internal/encryption"
	"github.com/aegis-os/platform/services/evidence-service/internal/events"
	"github.com/aegis-os/platform/services/evidence-service/internal/hashing"
	"github.com/aegis-os/platform/services/evidence-service/internal/repository"
	"github.com/aegis-os/platform/services/evidence-service/internal/storage"
	"github.com/go-redis/redis/v8"
)

type Service struct {
	repo     *repository.Repository
	rdb      *redis.Client
	minio    *storage.MinioClient
	producer *events.EventProducer
	aesKey   []byte
}

func NewService(repo *repository.Repository, rdb *redis.Client, minio *storage.MinioClient, producer *events.EventProducer) *Service {
	// Standard static key for testing/demo (32 bytes for AES-256)
	key := []byte("aegis_secure_32_byte_aes_key_pad")
	return &Service{
		repo:     repo,
		rdb:      rdb,
		minio:    minio,
		producer: producer,
		aesKey:   key,
	}
}

func (s *Service) InitUpload(ctx context.Context, caseID, fileName string) (string, error) {
	uploadID := time.Now().Format("20060102150405")
	key := "upload:session:" + uploadID

	session := map[string]string{
		"case_id":     caseID,
		"file_name":   fileName,
		"chunk_count": "0",
	}

	err := s.rdb.HMSet(ctx, key, session).Err()
	if err != nil {
		return "", err
	}
	_ = s.rdb.Expire(ctx, key, 24*time.Hour)

	_ = s.producer.PublishEvent(ctx, "scam.evidence.status", "evidence.upload.started", map[string]string{
		"upload_id": uploadID,
		"case_id":   caseID,
	})

	return uploadID, nil
}

func (s *Service) SaveChunk(ctx context.Context, uploadID string, chunkNumber int, data []byte) error {
	// Encrypt chunk data before caching
	encData, err := encryption.EncryptAES256GCM(data, s.aesKey)
	if err != nil {
		return err
	}

	key := fmt.Sprintf("upload:chunk:%s:%d", uploadID, chunkNumber)
	err = s.rdb.Set(ctx, key, encData, 24*time.Hour).Err()
	if err != nil {
		return err
	}

	// Increment chunk count
	sessKey := "upload:session:" + uploadID
	_ = s.rdb.HIncrBy(ctx, sessKey, "chunk_count", 1)

	return nil
}

func (s *Service) CompleteUpload(ctx context.Context, uploadID string) (*repository.EvidenceMetadata, error) {
	sessKey := "upload:session:" + uploadID
	session, err := s.rdb.HGetAll(ctx, sessKey).Result()
	if err != nil || len(session) == 0 {
		return nil, errors.New("upload session not found")
	}

	caseID := session["case_id"]
	fileName := session["file_name"]

	// Reassemble chunks
	var buffer bytes.Buffer
	chunkCount := 0
	for {
		key := fmt.Sprintf("upload:chunk:%s:%d", uploadID, chunkCount)
		val, err := s.rdb.Get(ctx, key).Result()
		if err != nil {
			break
		}

		// Decrypt chunk data
		decData, err := encryption.DecryptAES256GCM([]byte(val), s.aesKey)
		if err != nil {
			return nil, err
		}

		buffer.Write(decData)
		chunkCount++
	}

	if chunkCount == 0 {
		return nil, errors.New("no chunks uploaded")
	}

	fileBytes := buffer.Bytes()
	hash, err := hashing.GenerateSHA256(bytes.NewReader(fileBytes))
	if err != nil {
		return nil, err
	}

	// Check duplicates
	dup, err := s.repo.CheckDuplicate(ctx, hash)
	if err != nil {
		return nil, err
	}
	if dup != nil {
		return dup, nil // Return existing duplicate record
	}

	// Upload to MinIO (WORM strategy)
	objectName := fmt.Sprintf("cases/%s/evidence_%s_%s", caseID, hash[:8], fileName)
	err = s.minio.UploadObject(ctx, objectName, bytes.NewReader(fileBytes), int64(len(fileBytes)), "application/octet-stream")
	if err != nil {
		return nil, err
	}

	// Log metadata to DB
	meta := repository.EvidenceMetadata{
		ID:                 time.Now().Format("20060102150405"),
		CaseID:             caseID,
		FileName:           fileName,
		FileHashSHA256:     hash,
		WormStorageURL:     objectName,
		VerificationStatus: "VERIFIED",
		UploadedAt:         time.Now(),
	}

	err = s.repo.SaveMetadata(ctx, meta)
	if err != nil {
		return nil, err
	}

	// Log Chain of Custody
	custodyLog := repository.ChainOfCustody{
		ID:          time.Now().Format("20060102150405"),
		EvidenceID:  meta.ID,
		Action:      "EVIDENCE_INGESTED",
		PerformedBy: "SYSTEM_GATEWAY",
		Timestamp:   time.Now(),
	}
	_ = s.repo.LogCustody(ctx, custodyLog)

	// Clean caches
	_ = s.rdb.Del(ctx, sessKey).Err()
	for i := 0; i < chunkCount; i++ {
		_ = s.rdb.Del(ctx, fmt.Sprintf("upload:chunk:%s:%d", uploadID, i)).Err()
	}

	// Publish Kafka alerts
	_ = s.producer.PublishEvent(ctx, "scam.evidence.status", "evidence.upload.completed", meta)
	_ = s.producer.PublishEvent(ctx, "scam.evidence.status", "evidence.hash.generated", map[string]string{
		"evidence_id":      meta.ID,
		"file_hash_sha256": hash,
	})

	return &meta, nil
}

func (s *Service) GetEvidence(ctx context.Context, id string) (*repository.EvidenceMetadata, error) {
	// Try Cache first
	val, err := s.rdb.Get(ctx, "evidence:meta:"+id).Result()
	if err == nil {
		var meta repository.EvidenceMetadata
		if err := json.Unmarshal([]byte(val), &meta); err == nil {
			return &meta, nil
		}
	}

	meta, err := s.repo.GetMetadata(ctx, id)
	if err != nil {
		return nil, err
	}

	// Cache
	bytes, _ := json.Marshal(meta)
	_ = s.rdb.Set(ctx, "evidence:meta:"+id, bytes, 1*time.Hour).Err()

	return meta, nil
}

func (s *Service) GetDownloadURL(ctx context.Context, id string) (string, error) {
	meta, err := s.GetEvidence(ctx, id)
	if err != nil {
		return "", err
	}

	// Generate 15-minute signed S3 URL
	urlStr, err := s.minio.GenerateSignedURL(ctx, meta.WormStorageURL, 15*time.Minute)
	if err != nil {
		return "", err
	}

	_ = s.producer.PublishEvent(ctx, "scam.evidence.status", "evidence.downloaded", map[string]string{
		"evidence_id": id,
	})

	return urlStr, nil
}

func (s *Service) GetCaseEvidence(ctx context.Context, caseID string) ([]repository.EvidenceMetadata, error) {
	return s.repo.GetMetadataByCase(ctx, caseID)
}

func (s *Service) VerifyEvidence(ctx context.Context, id string) (bool, error) {
	meta, err := s.GetEvidence(ctx, id)
	if err != nil {
		return false, err
	}

	reader, err := s.minio.DownloadObject(ctx, meta.WormStorageURL)
	if err != nil {
		return false, err
	}
	defer reader.Close()

	// Recalculate hash to verify integrity
	valid, err := hashing.VerifySHA256(reader, meta.FileHashSHA256)
	if err != nil {
		return false, err
	}

	status := "VERIFIED"
	if !valid {
		status = "TAMPERED"
	}

	_ = s.repo.UpdateVerificationStatus(ctx, id, status)
	_ = s.rdb.Del(ctx, "evidence:meta:"+id).Err()

	_ = s.producer.PublishEvent(ctx, "scam.evidence.status", "evidence.verified", map[string]interface{}{
		"evidence_id":         id,
		"verification_status": status,
	})

	return valid, nil
}

func (s *Service) DeleteEvidence(ctx context.Context, id string) error {
	meta, err := s.GetEvidence(ctx, id)
	if err != nil {
		return err
	}

	err = s.minio.DeleteObject(ctx, meta.WormStorageURL)
	if err != nil {
		return err
	}

	err = s.repo.DeleteEvidence(ctx, id)
	if err != nil {
		return err
	}

	_ = s.rdb.Del(ctx, "evidence:meta:"+id).Err()
	_ = s.producer.PublishEvent(ctx, "scam.evidence.status", "evidence.deleted", map[string]string{
		"evidence_id": id,
	})

	return nil
}

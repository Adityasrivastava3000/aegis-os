package repository

import (
	"context"
	"database/sql"
	"errors"
	"time"
)

type EvidenceMetadata struct {
	ID                 string    `json:"evidence_id"`
	CaseID             string    `json:"case_id"`
	FileName           string    `json:"file_name"`
	FileHashSHA256     string    `json:"file_hash_sha256"`
	WormStorageURL     string    `json:"worm_storage_url"`
	VerificationStatus string    `json:"verification_status"`
	UploadedAt         time.Time `json:"uploaded_at"`
}

type ChainOfCustody struct {
	ID          string    `json:"custody_id"`
	EvidenceID  string    `json:"evidence_id"`
	Action      string    `json:"action"`
	PerformedBy string    `json:"performed_by"`
	Timestamp   time.Time `json:"timestamp"`
}

type Repository struct {
	db *sql.DB
}

func NewRepository(db *sql.DB) *Repository {
	return &Repository{db: db}
}

func (r *Repository) SaveMetadata(ctx context.Context, meta EvidenceMetadata) error {
	query := `INSERT INTO evidence (id, case_id, file_name, file_hash_sha256, worm_storage_url, verification_status, uploaded_at) VALUES ($1, $2, $3, $4, $5, $6, $7)`
	_, err := r.db.ExecContext(ctx, query, meta.ID, meta.CaseID, meta.FileName, meta.FileHashSHA256, meta.WormStorageURL, meta.VerificationStatus, meta.UploadedAt)
	return err
}

func (r *Repository) GetMetadata(ctx context.Context, id string) (*EvidenceMetadata, error) {
	query := `SELECT id, case_id, file_name, file_hash_sha256, worm_storage_url, verification_status, uploaded_at FROM evidence WHERE id = $1`
	row := r.db.QueryRowContext(ctx, query, id)

	var meta EvidenceMetadata
	err := row.Scan(&meta.ID, &meta.CaseID, &meta.FileName, &meta.FileHashSHA256, &meta.WormStorageURL, &meta.VerificationStatus, &meta.UploadedAt)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, errors.New("evidence not found")
		}
		return nil, err
	}
	return &meta, nil
}

func (r *Repository) CheckDuplicate(ctx context.Context, hash string) (*EvidenceMetadata, error) {
	query := `SELECT id, case_id, file_name, file_hash_sha256, worm_storage_url, verification_status, uploaded_at FROM evidence WHERE file_hash_sha256 = $1`
	row := r.db.QueryRowContext(ctx, query, hash)

	var meta EvidenceMetadata
	err := row.Scan(&meta.ID, &meta.CaseID, &meta.FileName, &meta.FileHashSHA256, &meta.WormStorageURL, &meta.VerificationStatus, &meta.UploadedAt)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, nil // No duplicate found
		}
		return nil, err
	}
	return &meta, nil
}

func (r *Repository) GetMetadataByCase(ctx context.Context, caseID string) ([]EvidenceMetadata, error) {
	query := `SELECT id, case_id, file_name, file_hash_sha256, worm_storage_url, verification_status, uploaded_at FROM evidence WHERE case_id = $1`
	rows, err := r.db.QueryContext(ctx, query, caseID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var results []EvidenceMetadata
	for rows.Next() {
		var meta EvidenceMetadata
		err := rows.Scan(&meta.ID, &meta.CaseID, &meta.FileName, &meta.FileHashSHA256, &meta.WormStorageURL, &meta.VerificationStatus, &meta.UploadedAt)
		if err != nil {
			return nil, err
		}
		results = append(results, meta)
	}
	return results, nil
}

func (r *Repository) UpdateVerificationStatus(ctx context.Context, id, status string) error {
	query := `UPDATE evidence SET verification_status = $1 WHERE id = $2`
	_, err := r.db.ExecContext(ctx, query, status, id)
	return err
}

func (r *Repository) LogCustody(ctx context.Context, log ChainOfCustody) error {
	query := `INSERT INTO chain_of_custody (id, evidence_id, action, performed_by, timestamp) VALUES ($1, $2, $3, $4, $5)`
	_, err := r.db.ExecContext(ctx, query, log.ID, log.EvidenceID, log.Action, log.PerformedBy, log.Timestamp)
	return err
}

func (r *Repository) DeleteEvidence(ctx context.Context, id string) error {
	query := `DELETE FROM evidence WHERE id = $1`
	_, err := r.db.ExecContext(ctx, query, id)
	return err
}

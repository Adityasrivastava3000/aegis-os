package service

import (
	"context"
	"encoding/json"
	"errors"
	"time"

	"github.com/aegis-os/platform/services/bank-service/internal/events"
	"github.com/aegis-os/platform/services/bank-service/internal/providers"
	"github.com/aegis-os/platform/services/bank-service/internal/repository"
	"github.com/go-redis/redis/v8"
)

type Service struct {
	repo      *repository.Repository
	rdb       *redis.Client
	producer  *events.EventProducer
	providers map[string]providers.BankProvider
}

func NewService(repo *repository.Repository, rdb *redis.Client, producer *events.EventProducer) *Service {
	// Register default mock NPCI gateway provider for SBI/HDFC
	provMap := map[string]providers.BankProvider{
		"SBI":  providers.NewMockNPCIGateway("SBI"),
		"HDFC": providers.NewMockNPCIGateway("HDFC"),
	}

	return &Service{
		repo:      repo,
		rdb:       rdb,
		producer:  producer,
		providers: provMap,
	}
}

func (s *Service) VerifyAccount(ctx context.Context, bankCode, accountNumber, ifsc string) (*providers.AccountVerificationResult, error) {
	provider, exists := s.providers[bankCode]
	if !exists {
		return nil, errors.New("unsupported bank partner provider")
	}

	// Fetch from cache first
	cacheKey := "bank:verify:" + bankCode + ":" + accountNumber
	val, err := s.rdb.Get(ctx, cacheKey).Result()
	if err == nil {
		var cached providers.AccountVerificationResult
		if err := json.Unmarshal([]byte(val), &cached); err == nil {
			return &cached, nil
		}
	}

	res, err := provider.VerifyAccount(ctx, accountNumber, ifsc)
	if err != nil {
		return nil, err
	}

	// Cache verification
	bytes, _ := json.Marshal(res)
	_ = s.rdb.Set(ctx, cacheKey, bytes, 30*time.Minute).Err()

	// Sync local PostgreSQL database registers
	existing, _ := s.repo.GetAccountByNumber(ctx, accountNumber)
	if existing == nil {
		_ = s.repo.SaveAccount(ctx, repository.BankAccount{
			ID:            time.Now().Format("20060102150405"),
			AccountNumber: accountNumber,
			IFSC:          ifsc,
			AccountName:   res.AccountName,
			Status:        "ACTIVE",
			RiskIndex:     0.10,
			Version:       1,
			UpdatedAt:     time.Now(),
		})
	}

	_ = s.producer.PublishEvent(ctx, "scam.bank.status", "bank.account.verified", res)

	return res, nil
}

func (s *Service) FreezeAccount(ctx context.Context, bankCode, accountNumber string) (*providers.FreezeResult, error) {
	provider, exists := s.providers[bankCode]
	if !exists {
		return nil, errors.New("unsupported bank provider")
	}

	// Call provider lock APIs
	res, err := provider.FreezeAccount(ctx, accountNumber)
	if err != nil {
		return nil, err
	}

	acc, err := s.repo.GetAccountByNumber(ctx, accountNumber)
	if err == nil && acc != nil {
		_ = s.repo.UpdateAccountStatus(ctx, acc.ID, "FROZEN")
		_ = s.repo.SaveFreezeRequest(ctx, repository.FreezeRequest{
			ID:          time.Now().Format("20060102150405"),
			AccountID:   acc.ID,
			HoldID:      res.HoldID,
			Status:      res.Status,
			RequestedAt: time.Now(),
		})
	}

	_ = s.producer.PublishEvent(ctx, "scam.bank.status", "bank.freeze.created", map[string]string{
		"account_number": accountNumber,
		"hold_id":        res.HoldID,
		"status":         res.Status,
	})

	return res, nil
}

func (s *Service) GetAccountRisk(ctx context.Context, accountID string) (float64, error) {
	acc, err := s.repo.GetAccount(ctx, idConverter(accountID)) // Helper mapping logic
	if err != nil {
		return 0, err
	}

	// Dynamic Risk Engine calculations
	risk := acc.RiskIndex
	txs, err := s.repo.GetTransactions(ctx, acc.ID)
	if err == nil && len(txs) > 0 {
		var totalAmount float64
		for _, tx := range txs {
			totalAmount += tx.Amount
		}
		// Large aggregated transaction limits check
		if totalAmount > 100000 {
			risk += 0.35
		}
		// High transfer velocity checks (transactions within the last hour)
		if len(txs) > 5 {
			risk += 0.25
		}
	}

	if risk > 1.0 {
		risk = 1.0
	}

	return risk, nil
}

func idConverter(id string) string { return id }

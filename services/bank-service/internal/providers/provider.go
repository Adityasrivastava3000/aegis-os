package providers

import (
	"context"
)

type AccountVerificationResult struct {
	AccountNumber string  `json:"account_number"`
	AccountName   string  `json:"account_name"`
	IsValid       bool    `json:"is_valid"`
	Status        string  `json:"status"`
	BankCode      string  `json:"bank_code"`
}

type UPIVerificationResult struct {
	UPIID       string  `json:"upi_id"`
	AccountName string  `json:"account_name"`
	IsValid     bool    `json:"is_valid"`
}

type FreezeResult struct {
	HoldID string `json:"hold_id"`
	Status string `json:"status"` // ACTIVE, FAILED
}

type BankProvider interface {
	GetBankCode() string
	VerifyAccount(ctx context.Context, accountNumber, ifsc string) (*AccountVerificationResult, error)
	VerifyUPI(ctx context.Context, upiID string) (*UPIVerificationResult, error)
	FreezeAccount(ctx context.Context, accountNumber string) (*FreezeResult, error)
	FreezeUPI(ctx context.Context, upiID string) (*FreezeResult, error)
}

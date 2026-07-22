package providers

import (
	"context"
	"strings"
	"time"
)

type MockNPCIGateway struct {
	bankCode string
}

func NewMockNPCIGateway(bankCode string) *MockNPCIGateway {
	return &MockNPCIGateway{bankCode: bankCode}
}

func (n *MockNPCIGateway) GetBankCode() string {
	return n.bankCode
}

func (n *MockNPCIGateway) VerifyAccount(ctx context.Context, accountNumber, ifsc string) (*AccountVerificationResult, error) {
	// Simple mock verification checks
	isValid := len(accountNumber) >= 10 && len(ifsc) == 11
	name := "Mock Account Holder"
	if strings.Contains(accountNumber, "999") {
		name = "Known Money Mule ACC"
	}

	return &AccountVerificationResult{
		AccountNumber: accountNumber,
		AccountName:   name,
		IsValid:       isValid,
		Status:        "ACTIVE",
		BankCode:      n.bankCode,
	}, nil
}

func (n *MockNPCIGateway) VerifyUPI(ctx context.Context, upiID string) (*UPIVerificationResult, error) {
	isValid := strings.Contains(upiID, "@")
	name := "Mock UPI Holder"

	return &UPIVerificationResult{
		UPIID:       upiID,
		AccountName: name,
		IsValid:     isValid,
	}, nil
}

func (n *MockNPCIGateway) FreezeAccount(ctx context.Context, accountNumber string) (*FreezeResult, error) {
	return &FreezeResult{
		HoldID: time.Now().Format("20060102150405"),
		Status: "ACTIVE",
	}, nil
}

func (n *MockNPCIGateway) FreezeUPI(ctx context.Context, upiID string) (*FreezeResult, error) {
	return &FreezeResult{
		HoldID: time.Now().Format("20060102150405"),
		Status: "ACTIVE",
	}, nil
}

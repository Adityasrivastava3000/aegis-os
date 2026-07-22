package repository

import (
	"context"
	"database/sql"
	"errors"
	"time"
)

type BankAccount struct {
	ID            string    `json:"account_id"`
	AccountNumber string    `json:"account_number"`
	IFSC          string    `json:"ifsc"`
	AccountName   string    `json:"account_name"`
	Status        string    `json:"status"` // ACTIVE, FROZEN
	RiskIndex     float64   `json:"risk_index"`
	Version       int       `json:"version"`
	UpdatedAt     time.Time `json:"updated_at"`
}

type BankTransaction struct {
	ID            string    `json:"transaction_id"`
	AccountID     string    `json:"account_id"`
	Amount        float64   `json:"amount"`
	RecipientHash string    `json:"recipient_hash"`
	OccurredAt    time.Time `json:"occurred_at"`
}

type FreezeRequest struct {
	ID          string    `json:"freeze_id"`
	AccountID   string    `json:"account_id"`
	HoldID      string    `json:"hold_id"`
	Status      string    `json:"status"` // PENDING, ACTIVE, FAILED
	RequestedAt time.Time `json:"requested_at"`
}

type Repository struct {
	db *sql.DB
}

func NewRepository(db *sql.DB) *Repository {
	return &Repository{db: db}
}

func (r *Repository) SaveAccount(ctx context.Context, acc BankAccount) error {
	query := `INSERT INTO bank_accounts (id, account_number, ifsc, account_name, status, risk_index, version, updated_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`
	_, err := r.db.ExecContext(ctx, query, acc.ID, acc.AccountNumber, acc.IFSC, acc.AccountName, acc.Status, acc.RiskIndex, acc.Version, acc.UpdatedAt)
	return err
}

func (r *Repository) GetAccount(ctx context.Context, id string) (*BankAccount, error) {
	query := `SELECT id, account_number, ifsc, account_name, status, risk_index, version, updated_at FROM bank_accounts WHERE id = $1`
	row := r.db.QueryRowContext(ctx, query, id)

	var acc BankAccount
	err := row.Scan(&acc.ID, &acc.AccountNumber, &acc.IFSC, &acc.AccountName, &acc.Status, &acc.RiskIndex, &acc.Version, &acc.UpdatedAt)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, errors.New("account not found")
		}
		return nil, err
	}
	return &acc, nil
}

func (r *Repository) GetAccountByNumber(ctx context.Context, accNum string) (*BankAccount, error) {
	query := `SELECT id, account_number, ifsc, account_name, status, risk_index, version, updated_at FROM bank_accounts WHERE account_number = $1`
	row := r.db.QueryRowContext(ctx, query, accNum)

	var acc BankAccount
	err := row.Scan(&acc.ID, &acc.AccountNumber, &acc.IFSC, &acc.AccountName, &acc.Status, &acc.RiskIndex, &acc.Version, &acc.UpdatedAt)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, nil // Return empty if not found
		}
		return nil, err
	}
	return &acc, nil
}

func (r *Repository) UpdateAccountRisk(ctx context.Context, id string, risk float64) error {
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	// Get current version for optimistic locking
	var version int
	err = tx.QueryRowContext(ctx, "SELECT version FROM bank_accounts WHERE id = $1 FOR UPDATE", id).Scan(&version)
	if err != nil {
		return err
	}

	query := `UPDATE bank_accounts SET risk_index = $1, version = version + 1, updated_at = NOW() WHERE id = $2 AND version = $3`
	_, err = tx.ExecContext(ctx, query, risk, id, version)
	if err != nil {
		return err
	}

	return tx.Commit()
}

func (r *Repository) SaveTransaction(ctx context.Context, t BankTransaction) error {
	query := `INSERT INTO bank_transactions (id, account_id, amount, recipient_hash, occurred_at) VALUES ($1, $2, $3, $4, $5)`
	_, err := r.db.ExecContext(ctx, query, t.ID, t.AccountID, t.Amount, t.RecipientHash, t.OccurredAt)
	return err
}

func (r *Repository) GetTransactions(ctx context.Context, accID string) ([]BankTransaction, error) {
	query := `SELECT id, account_id, amount, recipient_hash, occurred_at FROM bank_transactions WHERE account_id = $1`
	rows, err := r.db.QueryContext(ctx, query, accID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var results []BankTransaction
	for rows.Next() {
		var t BankTransaction
		err := rows.Scan(&t.ID, &t.AccountID, &t.Amount, &t.RecipientHash, &t.OccurredAt)
		if err != nil {
			return nil, err
		}
		results = append(results, t)
	}
	return results, nil
}

func (r *Repository) SaveFreezeRequest(ctx context.Context, req FreezeRequest) error {
	query := `INSERT INTO freeze_requests (id, account_id, hold_id, status, requested_at) VALUES ($1, $2, $3, $4, $5)`
	_, err := r.db.ExecContext(ctx, query, req.ID, req.AccountID, req.HoldID, req.Status, req.RequestedAt)
	return err
}

func (r *Repository) UpdateAccountStatus(ctx context.Context, id, status string) error {
	query := `UPDATE bank_accounts SET status = $1, updated_at = NOW() WHERE id = $2`
	_, err := r.db.ExecContext(ctx, query, status, id)
	return err
}

package repository

import (
	"context"
	"database/sql"
	"errors"
	"time"

	"github.com/aegis-os/platform/services/case-manager/internal/dto"
	_ "github.com/lib/pq"
)

type Repository struct {
	db *sql.DB
}

func NewRepository(db *sql.DB) *Repository {
	return &Repository{db: db}
}

func (r *Repository) CreateCase(ctx context.Context, req dto.CreateCaseRequest) (*dto.CaseResponse, error) {
	query := `INSERT INTO cases (status, severity_score) VALUES ($1, $2) RETURNING id, created_at, updated_at, status, severity_score`
	row := r.db.QueryRowContext(ctx, query, req.Status, req.SeverityScore)

	var res dto.CaseResponse
	err := row.Scan(&res.ID, &res.CreatedAt, &res.UpdatedAt, &res.Status, &res.SeverityScore)
	if err != nil {
		return nil, err
	}
	return &res, nil
}

func (r *Repository) GetCase(ctx context.Context, id string) (*dto.CaseResponse, error) {
	query := `SELECT id, created_at, updated_at, status, severity_score, investigator_id FROM cases WHERE id = $1`
	row := r.db.QueryRowContext(ctx, query, id)

	var res dto.CaseResponse
	var invID sql.NullString
	err := row.Scan(&res.ID, &res.CreatedAt, &res.UpdatedAt, &res.Status, &res.SeverityScore, &invID)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, errors.New("case not found")
		}
		return nil, err
	}

	if invID.Valid {
		val := invID.String
		res.InvestigatorID = &val
	}
	return &res, nil
}

func (r *Repository) ListCases(ctx context.Context, status string, page, limit int) ([]dto.CaseResponse, error) {
	offset := (page - 1) * limit
	query := `SELECT id, created_at, updated_at, status, severity_score, investigator_id FROM cases WHERE ($1 = '' OR status = $1) ORDER BY created_at DESC LIMIT $2 OFFSET $3`
	rows, err := r.db.QueryContext(ctx, query, status, limit, offset)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var cases []dto.CaseResponse
	for rows.Next() {
		var res dto.CaseResponse
		var invID sql.NullString
		err := rows.Scan(&res.ID, &res.CreatedAt, &res.UpdatedAt, &res.Status, &res.SeverityScore, &invID)
		if err != nil {
			return nil, err
		}
		if invID.Valid {
			val := invID.String
			res.InvestigatorID = &val
		}
		cases = append(cases, res)
	}
	return cases, nil
}

func (r *Repository) UpdateCase(ctx context.Context, id string, req dto.UpdateCaseRequest) (*dto.CaseResponse, error) {
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback()

	// Get current version for optimistic locking
	var version int
	var currentStatus string
	var currentSeverity float64
	err = tx.QueryRowContext(ctx, "SELECT version, status, severity_score FROM cases WHERE id = $1 FOR UPDATE", id).Scan(&version, &currentStatus, &currentSeverity)
	if err != nil {
		return nil, err
	}

	status := currentStatus
	if req.Status != nil {
		status = *req.Status
	}
	severity := currentSeverity
	if req.SeverityScore != nil {
		severity = *req.SeverityScore
	}

	updateQuery := `UPDATE cases SET status = $1, severity_score = $2, version = version + 1, updated_at = NOW() WHERE id = $3 AND version = $4 RETURNING id, created_at, updated_at, status, severity_score`
	row := tx.QueryRowContext(ctx, updateQuery, status, severity, id, version)

	var res dto.CaseResponse
	err = row.Scan(&res.ID, &res.CreatedAt, &res.UpdatedAt, &res.Status, &res.SeverityScore)
	if err != nil {
		return nil, err
	}

	err = tx.Commit()
	if err != nil {
		return nil, err
	}

	return &res, nil
}

func (r *Repository) PatchStatus(ctx context.Context, id, status string) error {
	query := `UPDATE cases SET status = $1, updated_at = NOW() WHERE id = $2`
	_, err := r.db.ExecContext(ctx, query, status, id)
	return err
}

func (r *Repository) PatchPriority(ctx context.Context, id string, severity float64) error {
	query := `UPDATE cases SET severity_score = $1, updated_at = NOW() WHERE id = $2`
	_, err := r.db.ExecContext(ctx, query, severity, id)
	return err
}

func (r *Repository) AssignInvestigator(ctx context.Context, id, invID string) error {
	query := `UPDATE cases SET investigator_id = $1, updated_at = NOW() WHERE id = $2`
	_, err := r.db.ExecContext(ctx, query, invID, id)
	return err
}

func (r *Repository) DeleteCase(ctx context.Context, id string) error {
	query := `DELETE FROM cases WHERE id = $1`
	_, err := r.db.ExecContext(ctx, query, id)
	return err
}

func (r *Repository) AddTimeline(ctx context.Context, id, event string) (*dto.TimelineResponse, error) {
	query := `INSERT INTO timelines (case_id, event) VALUES ($1, $2) RETURNING id, case_id, event, created_at`
	row := r.db.QueryRowContext(ctx, query, id, event)

	var res dto.TimelineResponse
	err := row.Scan(&res.ID, &res.CaseID, &res.Event, &res.CreatedAt)
	if err != nil {
		return nil, err
	}
	return &res, nil
}

func (r *Repository) GetTimeline(ctx context.Context, id string) ([]dto.TimelineResponse, error) {
	query := `SELECT id, case_id, event, created_at FROM timelines WHERE case_id = $1 ORDER BY created_at ASC`
	rows, err := r.db.QueryContext(ctx, query, id)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var timelines []dto.TimelineResponse
	for rows.Next() {
		var res dto.TimelineResponse
		err := rows.Scan(&res.ID, &res.CaseID, &res.Event, &res.CreatedAt)
		if err != nil {
			return nil, err
		}
		timelines = append(timelines, res)
	}
	return timelines, nil
}

func (r *Repository) AddNote(ctx context.Context, id, note string) error {
	query := `INSERT INTO notes (case_id, note) VALUES ($1, $2)`
	_, err := r.db.ExecContext(ctx, query, id, note)
	return err
}

package dto

import "time"

type CreateCaseRequest struct {
	Status        string  `json:"status" binding:"required,oneof=INITIATED ANALYZING INTERCEPTED CLOSED"`
	SeverityScore float64 `json:"severity_score" binding:"required,numeric,min=0,max=1"`
}

type UpdateCaseRequest struct {
	Status        *string  `json:"status" binding:"omitempty,oneof=INITIATED ANALYZING INTERCEPTED CLOSED"`
	SeverityScore *float64 `json:"severity_score" binding:"omitempty,numeric,min=0,max=1"`
}

type PatchStatusRequest struct {
	Status string `json:"status" binding:"required,oneof=INITIATED ANALYZING INTERCEPTED CLOSED"`
}

type PatchPriorityRequest struct {
	SeverityScore float64 `json:"severity_score" binding:"required,numeric,min=0,max=1"`
}

type AssignCaseRequest struct {
	InvestigatorID string `json:"investigator_id" binding:"required,uuid4"`
}

type CreateTimelineRequest struct {
	Event string `json:"event" binding:"required,min=5"`
}

type AddNoteRequest struct {
	Note string `json:"note" binding:"required,min=5"`
}

type CaseResponse struct {
	ID             string    `json:"case_id"`
	CreatedAt      time.Time `json:"created_at"`
	UpdatedAt      time.Time `json:"updated_at"`
	Status         string    `json:"status"`
	SeverityScore  float64   `json:"severity_score"`
	InvestigatorID *string   `json:"investigator_id,omitempty"`
}

type TimelineResponse struct {
	ID        string    `json:"timeline_id"`
	CaseID    string    `json:"case_id"`
	Event     string    `json:"event"`
	CreatedAt time.Time `json:"created_at"`
}

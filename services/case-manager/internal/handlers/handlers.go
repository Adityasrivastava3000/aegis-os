package handlers

import (
	"net/http"
	"strconv"
	"time"

	"github.com/aegis-os/platform/services/case-manager/internal/dto"
	"github.com/aegis-os/platform/services/case-manager/internal/service"
	"github.com/gin-gonic/gin"
)

type Handlers struct {
	svc *service.Service
}

func NewHandlers(svc *service.Service) *Handlers {
	return &Handlers{svc: svc}
}

func (h *Handlers) CreateCase(c *gin.Context) {
	var req dto.CreateCaseRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error_code": "VALIDATION_ERROR", "message": err.Error(), "timestamp": time.Now().Format(time.RFC3339)})
		return
	}

	res, err := h.svc.CreateCase(c.Request.Context(), req)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error_code": "INTERNAL_SERVER_ERROR", "message": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, res)
}

func (h *Handlers) GetCase(c *gin.Context) {
	id := c.Param("id")
	res, err := h.svc.GetCase(c.Request.Context(), id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error_code": "RESOURCE_NOT_FOUND", "message": err.Error()})
		return
	}
	c.JSON(http.StatusOK, res)
}

func (h *Handlers) ListCases(c *gin.Context) {
	status := c.Query("status")
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "20"))

	res, err := h.svc.ListCases(c.Request.Context(), status, page, limit)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error_code": "INTERNAL_SERVER_ERROR", "message": err.Error()})
		return
	}
	c.JSON(http.StatusOK, res)
}

func (h *Handlers) UpdateCase(c *gin.Context) {
	id := c.Param("id")
	var req dto.UpdateCaseRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error_code": "VALIDATION_ERROR", "message": err.Error()})
		return
	}

	res, err := h.svc.UpdateCase(c.Request.Context(), id, req)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error_code": "INTERNAL_SERVER_ERROR", "message": err.Error()})
		return
	}
	c.JSON(http.StatusOK, res)
}

func (h *Handlers) PatchStatus(c *gin.Context) {
	id := c.Param("id")
	var req dto.PatchStatusRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error_code": "VALIDATION_ERROR", "message": err.Error()})
		return
	}

	err := h.svc.PatchStatus(c.Request.Context(), id, req.Status)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error_code": "INTERNAL_SERVER_ERROR", "message": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"status": "updated"})
}

func (h *Handlers) PatchPriority(c *gin.Context) {
	id := c.Param("id")
	var req dto.PatchPriorityRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error_code": "VALIDATION_ERROR", "message": err.Error()})
		return
	}

	err := h.svc.PatchPriority(c.Request.Context(), id, req.SeverityScore)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error_code": "INTERNAL_SERVER_ERROR", "message": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"status": "updated"})
}

func (h *Handlers) AssignInvestigator(c *gin.Context) {
	id := c.Param("id")
	var req dto.AssignCaseRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error_code": "VALIDATION_ERROR", "message": err.Error()})
		return
	}

	err := h.svc.AssignInvestigator(c.Request.Context(), id, req.InvestigatorID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error_code": "INTERNAL_SERVER_ERROR", "message": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"status": "assigned"})
}

func (h *Handlers) DeleteCase(c *gin.Context) {
	id := c.Param("id")
	err := h.svc.DeleteCase(c.Request.Context(), id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error_code": "INTERNAL_SERVER_ERROR", "message": err.Error()})
		return
	}
	c.JSON(http.StatusNoContent, nil)
}

func (h *Handlers) AddTimeline(c *gin.Context) {
	id := c.Param("id")
	var req dto.CreateTimelineRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error_code": "VALIDATION_ERROR", "message": err.Error()})
		return
	}

	res, err := h.svc.AddTimeline(c.Request.Context(), id, req.Event)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error_code": "INTERNAL_SERVER_ERROR", "message": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, res)
}

func (h *Handlers) GetTimeline(c *gin.Context) {
	id := c.Param("id")
	res, err := h.svc.GetTimeline(c.Request.Context(), id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error_code": "INTERNAL_SERVER_ERROR", "message": err.Error()})
		return
	}
	c.JSON(http.StatusOK, res)
}

func (h *Handlers) AddNote(c *gin.Context) {
	id := c.Param("id")
	var req dto.AddNoteRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error_code": "VALIDATION_ERROR", "message": err.Error()})
		return
	}

	err := h.svc.AddNote(c.Request.Context(), id, req.Note)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error_code": "INTERNAL_SERVER_ERROR", "message": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, gin.H{"status": "note added"})
}

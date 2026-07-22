package handlers

import (
	"net/http"
	"strconv"

	"github.com/aegis-os/platform/services/graph-service/internal/service"
	"github.com/gin-gonic/gin"
)

type Handlers struct {
	svc *service.Service
}

func NewHandlers(svc *service.Service) *Handlers {
	return &Handlers{svc: svc}
}

type EntityRequest struct {
	Label      string                 `json:"label" binding:"required"`
	ID         string                 `json:"id" binding:"required"`
	Properties map[string]interface{} `json:"properties"`
}

type RelationshipRequest struct {
	SourceLabel string                 `json:"source_label" binding:"required"`
	SourceID    string                 `json:"source_id" binding:"required"`
	TargetLabel string                 `json:"target_label" binding:"required"`
	TargetID    string                 `json:"target_id" binding:"required"`
	Type        string                 `json:"type" binding:"required"`
	Properties  map[string]interface{} `json:"properties"`
}

func (h *Handlers) CreateEntity(c *gin.Context) {
	var req EntityRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	err := h.svc.AddEntity(c.Request.Context(), req.Label, req.ID, req.Properties)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, gin.H{"status": "ENTITY_CREATED"})
}

func (h *Handlers) CreateRelationship(c *gin.Context) {
	var req RelationshipRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	err := h.svc.AddRelationship(c.Request.Context(), req.SourceLabel, req.SourceID, req.TargetLabel, req.TargetID, req.Type, req.Properties)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, gin.H{"status": "RELATIONSHIP_CREATED"})
}

func (h *Handlers) GetNeighbors(c *gin.Context) {
	nodeID := c.Query("node_id")
	if nodeID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "node_id parameter is required"})
		return
	}

	path, err := h.svc.GetNeighbors(c.Request.Context(), nodeID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, path)
}

func (h *Handlers) FindPath(c *gin.Context) {
	start := c.Query("start")
	end := c.Query("end")
	if start == "" || end == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "start and end parameters are required"})
		return
	}

	path, err := h.svc.FindShortestPath(c.Request.Context(), start, end)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, path)
}

func (h *Handlers) PropagateRisk(c *gin.Context) {
	hash := c.Query("account_hash")
	riskStr := c.Query("risk")
	risk, err := strconv.ParseFloat(riskStr, 64)
	if hash == "" || err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid account_hash or risk parameter"})
		return
	}

	err = h.svc.PropagateRisk(c.Request.Context(), hash, risk)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"status": "RISK_PROPAGATED"})
}

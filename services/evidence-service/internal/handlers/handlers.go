package handlers

import (
	"io"
	"net/http"
	"strconv"
	"time"

	"github.com/aegis-os/platform/services/evidence-service/internal/service"
	"github.com/gin-gonic/gin"
)

type Handlers struct {
	svc *service.Service
}

func NewHandlers(svc *service.Service) *Handlers {
	return &Handlers{svc: svc}
}

type InitUploadRequest struct {
	CaseID   string `json:"case_id" binding:"required"`
	FileName string `json:"file_name" binding:"required"`
}

func (h *Handlers) InitUpload(c *gin.Context) {
	var req InitUploadRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error_code": "VALIDATION_ERROR", "message": err.Error()})
		return
	}

	uploadID, err := h.svc.InitUpload(c.Request.Context(), req.CaseID, req.FileName)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"upload_id": uploadID,
		"status":    "INITIALIZED",
	})
}

func (h *Handlers) UploadChunk(c *gin.Context) {
	uploadID := c.Param("id")
	chunkNumStr := c.Query("chunk_number")
	chunkNum, err := strconv.Atoi(chunkNumStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid chunk number"})
		return
	}

	// Read raw body payload
	body, err := io.ReadAll(c.Request.Body)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to read body data"})
		return
	}

	// Check max size (10MB limit per chunk payload for safety check)
	if len(body) > 10*1024*1024 {
		c.JSON(http.StatusRequestEntityTooLarge, gin.H{"error": "Chunk size exceeds maximum limit of 10MB"})
		return
	}

	err = h.svc.SaveChunk(c.Request.Context(), uploadID, chunkNum, body)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"status": "CHUNK_SAVED"})
}

func (h *Handlers) CompleteUpload(c *gin.Context) {
	uploadID := c.Param("id")

	meta, err := h.svc.CompleteUpload(c.Request.Context(), uploadID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, meta)
}

func (h *Handlers) GetEvidence(c *gin.Context) {
	id := c.Param("id")
	meta, err := h.svc.GetEvidence(c.Request.Context(), id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Evidence not found"})
		return
	}
	c.JSON(http.StatusOK, meta)
}

func (h *Handlers) GetMetadata(c *gin.Context) {
	id := c.Param("id")
	meta, err := h.svc.GetEvidence(c.Request.Context(), id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Evidence not found"})
		return
	}
	c.JSON(http.StatusOK, meta)
}

func (h *Handlers) GetDownloadURL(c *gin.Context) {
	id := c.Param("id")
	urlStr, err := h.svc.GetDownloadURL(c.Request.Context(), id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"download_url": urlStr})
}

func (h *Handlers) VerifyEvidence(c *gin.Context) {
	id := c.Param("id")
	valid, err := h.svc.VerifyEvidence(c.Request.Context(), id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{
		"evidence_id": id,
		"verified":    valid,
		"timestamp":   time.Now().Format(time.RFC3339),
	})
}

func (h *Handlers) DeleteEvidence(c *gin.Context) {
	id := c.Param("id")
	err := h.svc.DeleteEvidence(c.Request.Context(), id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusNoContent, nil)
}

func (h *Handlers) GetCaseEvidence(c *gin.Context) {
	caseID := c.Param("caseId")
	results, err := h.svc.GetCaseEvidence(c.Request.Context(), caseID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, results)
}

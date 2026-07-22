package handlers

import (
	"net/http"
	"time"

	"github.com/aegis-os/platform/services/notification-service/internal/utils"
	"github.com/aegis-os/platform/services/notification-service/internal/websocket"
	"github.com/gin-gonic/gin"
	gorilla "github.com/gorilla/websocket"
	"go.uber.org/zap"
)

type Handlers struct {
	hub *websocket.Hub
}

func NewHandlers(hub *websocket.Hub) *Handlers {
	return &Handlers{hub: hub}
}

var upgrader = gorilla.Upgrader{
	ReadBufferSize:  1024,
	WriteBufferSize: 1024,
	CheckOrigin: func(r *http.Request) bool {
		return true
	},
}

type SendNotificationRequest struct {
	RecipientID string      `json:"recipient_id" binding:"required"`
	Role        string      `json:"role" binding:"required,oneof=CITIZEN POLICE COMMAND_CENTER BANK"`
	Message     interface{} `json:"message" binding:"required"`
}

func (h *Handlers) ConnectWebSocket(c *gin.Context) {
	conn, err := upgrader.Upgrade(c.Writer, c.Request, nil)
	if err != nil {
		utils.Log.Error("Failed to upgrade connection to WebSocket", zap.Error(err))
		return
	}

	role := c.DefaultQuery("role", "CITIZEN")
	clientID := c.DefaultQuery("client_id", "mock-client-id")

	client := &websocket.Client{
		ID:   clientID,
		Role: role,
		Conn: conn,
		Send: make(chan []byte, 256),
	}

	h.hub.RegisterClient(client)

	// Start write pumps
	go h.writePump(client)
	// Start read pumps (blocks)
	h.readPump(client)
}

func (h *Handlers) SendNotification(c *gin.Context) {
	var req SendNotificationRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Broadcast directly to role channel
	h.hub.BroadcastToRole(req.Role, map[string]interface{}{
		"recipient_id": req.RecipientID,
		"payload":      req.Message,
		"timestamp":    time.Now().Format(time.RFC3339),
	})

	c.JSON(http.StatusOK, gin.H{"status": "SENT"})
}

func (h *Handlers) Broadcast(c *gin.Context) {
	var message interface{}
	if err := c.ShouldBindJSON(&message); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	h.hub.BroadcastAll(message)
	c.JSON(http.StatusOK, gin.H{"status": "BROADCAST_SENT"})
}

func (h *Handlers) readPump(c *websocket.Client) {
	defer func() {
		h.hub.UnregisterClient(c)
		c.Conn.Close()
	}()

	for {
		_, _, err := c.Conn.ReadMessage()
		if err != nil {
			break
		}
	}
}

func (h *Handlers) writePump(c *websocket.Client) {
	defer c.Conn.Close()

	for msg := range c.Send {
		err := c.Conn.WriteMessage(gorilla.TextMessage, msg)
		if err != nil {
			break
		}
	}
}

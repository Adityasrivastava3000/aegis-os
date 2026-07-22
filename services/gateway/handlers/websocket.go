package handlers

import (
	"net/http"

	"github.com/aegis-os/platform/services/gateway/internal/utils"
	"github.com/gin-gonic/gin"
	"github.com/gorilla/websocket"
	"go.uber.org/zap"
)

var upgrader = websocket.Upgrader{
	ReadBufferSize:  1024,
	WriteBufferSize: 1024,
	CheckOrigin: func(r *http.Request) bool {
		// Allow all origins for the hackathon deployment
		return true
	},
}

func UpgradeWebSocket(c *gin.Context) {
	conn, err := upgrader.Upgrade(c.Writer, c.Request, nil)
	if err != nil {
		utils.Log.Error("Failed to upgrade HTTP connection to WebSocket", zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to upgrade connection"})
		return
	}
	defer conn.Close()

	utils.Log.Info("WebSocket connection successfully established")

	// Read and echo message loop
	for {
		messageType, p, err := conn.ReadMessage()
		if err != nil {
			utils.Log.Info("WebSocket connection closed by client")
			return
		}
		if err := conn.WriteMessage(messageType, p); err != nil {
			utils.Log.Error("Failed to write WebSocket message", zap.Error(err))
			return
		}
	}
}

package websocket

import (
	"encoding/json"
	"sync"

	"github.com/aegis-os/platform/services/notification-service/internal/utils"
	"github.com/gorilla/websocket"
	"go.uber.org/zap"
)

type Client struct {
	ID   string
	Role string // CITIZEN, POLICE, COMMAND_CENTER, BANK
	Conn *websocket.Conn
	Send chan []byte
}

type Hub struct {
	clients    map[*Client]bool
	register   chan *Client
	unregister chan *Client
	broadcast  chan []byte
	mutex      sync.RWMutex
}

func NewHub() *Hub {
	return &Hub{
		clients:    make(map[*Client]bool),
		register:   make(chan *Client),
		unregister: make(chan *Client),
		broadcast:  make(chan []byte),
	}
}

func (h *Hub) Run() {
	for {
		select {
		case client := <-h.register:
			h.mutex.Lock()
			h.clients[client] = true
			h.mutex.Unlock()
			utils.Log.Info("Client registered successfully", zap.String("id", client.ID), zap.String("role", client.Role))

		case client := <-h.unregister:
			h.mutex.Lock()
			if _, ok := h.clients[client]; ok {
				delete(h.clients, client)
				close(client.Send)
				utils.Log.Info("Client unregistered successfully", zap.String("id", client.ID))
			}
			h.mutex.Unlock()

		case message := <-h.broadcast:
			h.mutex.RLock()
			for client := range h.clients {
				select {
				case client.Send <- message:
				default:
					close(client.Send)
					delete(h.clients, client)
				}
			}
			h.mutex.RUnlock()
		}
	}
}

func (h *Hub) RegisterClient(c *Client) {
	h.register <- c
}

func (h *Hub) UnregisterClient(c *Client) {
	h.unregister <- c
}

func (h *Hub) BroadcastToRole(role string, message interface{}) {
	bytes, err := json.Marshal(message)
	if err != nil {
		utils.Log.Error("Failed to marshal broadcast message", zap.Error(err))
		return
	}

	h.mutex.RLock()
	defer h.mutex.RUnlock()

	for client := range h.clients {
		if client.Role == role {
			select {
			case client.Send <- bytes:
			default:
				utils.Log.Warn("Failed to send message to client, channel blocked", zap.String("id", client.ID))
			}
		}
	}
}

func (h *Hub) BroadcastAll(message interface{}) {
	bytes, err := json.Marshal(message)
	if err != nil {
		utils.Log.Error("Failed to marshal broadcast message", zap.Error(err))
		return
	}
	h.broadcast <- bytes
}

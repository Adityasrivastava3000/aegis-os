package grpc

import (
	"context"
	"time"

	"google.golang.org/grpc"
	"google.golang.org/grpc/credentials/insecure"
)

type ClientManager struct {
	Conn *grpc.ClientConn
}

func NewClientManager(target string) (*ClientManager, error) {
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	conn, err := grpc.DialContext(ctx, target, 
		grpc.WithTransportCredentials(insecure.NewCredentials()),
		grpc.WithBlock(),
	)
	if err != nil {
		return nil, err
	}

	return &ClientManager{Conn: conn}, nil
}

func (cm *ClientManager) Close() error {
	if cm.Conn != nil {
		return cm.Conn.Close()
	}
	return nil
}

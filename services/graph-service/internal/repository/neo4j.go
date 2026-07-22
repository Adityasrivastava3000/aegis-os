package repository

import (
	"context"
	"time"

	"github.com/aegis-os/platform/services/graph-service/internal/utils"
	"github.com/neo4j/neo4j-go-driver/v5/neo4j"
	"go.uber.org/zap"
)

type Neo4jRepository struct {
	driver neo4j.DriverWithContext
}

func NewNeo4jRepository(uri, user, password string) (*Neo4jRepository, error) {
	// Connect to Neo4j database using bolt protocol
	driver, err := neo4j.NewDriverWithContext(uri, neo4j.BasicAuth(user, password, ""))
	if err != nil {
		return nil, err
	}

	// Verify connectivity
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	err = driver.VerifyConnectivity(ctx)
	if err != nil {
		return nil, err
	}

	repo := &Neo4jRepository{driver: driver}
	repo.initConstraints(context.Background())

	return repo, nil
}

func (r *Neo4jRepository) Close(ctx context.Context) error {
	if r.driver != nil {
		return r.driver.Close(ctx)
	}
	return nil
}

func (r *Neo4jRepository) initConstraints(ctx context.Context) {
	session := r.driver.NewSession(ctx, neo4j.SessionConfig{AccessMode: neo4j.AccessModeWrite})
	defer session.Close(ctx)

	constraints := []string{
		"CREATE CONSTRAINT UNIQUE_CITIZEN_UUID IF NOT EXISTS FOR (c:Citizen) REQUIRE c.uuid IS UNIQUE",
		"CREATE CONSTRAINT UNIQUE_ACCOUNT_HASH IF NOT EXISTS FOR (a:Account) REQUIRE a.hash IS UNIQUE",
		"CREATE CONSTRAINT UNIQUE_PHONE_HASH IF NOT EXISTS FOR (p:Phone) REQUIRE p.number_hash IS UNIQUE",
		"CREATE CONSTRAINT UNIQUE_DEVICE_HASH IF NOT EXISTS FOR (d:Device) REQUIRE d.fingerprint_hash IS UNIQUE",
		"CREATE INDEX INDEX_ACCOUNT_RISK IF NOT EXISTS FOR (a:Account) ON (a.risk_index)",
	}

	for _, query := range constraints {
		_, err := session.Run(ctx, query, nil)
		if err != nil {
			utils.Log.Warn("Failed to execute Neo4j constraint check", zap.String("query", query), zap.Error(err))
		}
	}
	utils.Log.Info("Neo4j database constraints initialized successfully")
}

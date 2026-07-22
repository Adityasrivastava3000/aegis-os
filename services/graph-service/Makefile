.PHONY: build run test clean docker-build docker-run

BINARY_NAME=aegis-graph-service

build:
	go build -o bin/$(BINARY_NAME) cmd/main.go

run:
	go run cmd/main.go

test:
	go test -v ./...

clean:
	rm -rf bin/
	go clean

docker-build:
	docker build -t aegis-graph-service:latest .

docker-run:
	docker run -p 8083:8083 --env-file ../../.env aegis-graph-service:latest

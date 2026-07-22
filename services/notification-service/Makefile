.PHONY: build run test clean docker-build docker-run

BINARY_NAME=aegis-notification-service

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
	docker build -t aegis-notification-service:latest .

docker-run:
	docker run -p 8086:8086 --env-file ../../.env aegis-notification-service:latest

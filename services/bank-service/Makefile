.PHONY: build run test clean docker-build docker-run

BINARY_NAME=aegis-bank-service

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
	docker build -t aegis-bank-service:latest .

docker-run:
	docker run -p 8087:8087 --env-file ../../.env aegis-bank-service:latest

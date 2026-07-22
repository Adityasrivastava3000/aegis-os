.PHONY: build run test clean docker-build docker-run

BINARY_NAME=aegis-gateway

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
	docker build -t aegis-gateway:latest .

docker-run:
	docker run -p 8080:8080 -p 9090:9090 --env-file ../../.env aegis-gateway:latest

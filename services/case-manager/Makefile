.PHONY: build run test clean docker-build docker-run

BINARY_NAME=aegis-case-manager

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
	docker build -t aegis-case-manager:latest .

docker-run:
	docker run -p 8081:8081 --env-file ../../.env aegis-case-manager:latest

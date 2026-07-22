# ==========================================
# STAGE 1: Build the Go binary
# ==========================================
FROM golang:1.24-alpine AS builder

WORKDIR /app

RUN apk add --no-cache git gcc musl-dev

COPY go.mod go.sum ./
RUN go mod download

COPY . .

RUN CGO_ENABLED=0 GOOS=linux go build -ldflags="-w -s" -o aegis-notification-service cmd/main.go

# ==========================================
# STAGE 2: Run in minimal container
# ==========================================
FROM alpine:3.19

WORKDIR /root/

RUN apk add --no-cache ca-certificates tzdata curl

COPY --from=builder /app/aegis-notification-service .

EXPOSE 8086

ENTRYPOINT ["./aegis-notification-service"]

# ==========================================
# STAGE 1: Build the Go gateway binary
# ==========================================
FROM golang:1.24-alpine AS builder

WORKDIR /app

# Install standard build packages
RUN apk add --no-cache git gcc musl-dev

# Copy dependency files
COPY go.mod go.sum ./
RUN go mod download

# Copy source files
COPY . .

# Compile optimized static binary
RUN CGO_ENABLED=0 GOOS=linux go build -ldflags="-w -s" -o aegis-gateway cmd/main.go

# ==========================================
# STAGE 2: Run in minimal container
# ==========================================
FROM alpine:3.19

WORKDIR /root/

# Install base packages
RUN apk add --no-cache ca-certificates tzdata curl

# Copy compiled binary from builder stage
COPY --from=builder /app/aegis-gateway .

EXPOSE 8080 9090

ENTRYPOINT ["./aegis-gateway"]

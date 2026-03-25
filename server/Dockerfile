# Build (GOTOOLCHAIN=auto matches go.mod if the image’s Go is older)
FROM golang:1.24-alpine AS builder
ENV GOTOOLCHAIN=auto
# One apk for TLS (go mod + runtime); avoids a second Alpine stage re-running apk.
RUN apk add --no-cache ca-certificates
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -o /synthetic-bull ./cmd/synthetic-bull

# Run — scratch + certs copied from builder (no apk in this stage)
FROM scratch
WORKDIR /app
COPY --from=builder /etc/ssl/certs/ca-certificates.crt /etc/ssl/certs/
COPY --from=builder /synthetic-bull /app/synthetic-bull
COPY --from=builder /src/config /app/config
EXPOSE 8080
ENTRYPOINT ["/app/synthetic-bull"]

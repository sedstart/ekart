FROM golang:1.22-alpine AS builder

WORKDIR /src

COPY go.mod go.sum ./
RUN go mod download

COPY . .

RUN CGO_ENABLED=0 GOOS=linux go build -o /out/server .
RUN CGO_ENABLED=0 GOOS=linux go build -o /out/seed ./cmd/seed

FROM alpine:3.20

WORKDIR /app

RUN adduser -D -u 10001 appuser \
  && mkdir -p /data \
  && chown -R appuser:appuser /app /data

COPY --from=builder /out/server /app/server
COPY --from=builder /out/seed /app/seed
COPY docker-entrypoint.sh /app/docker-entrypoint.sh

RUN chmod +x /app/docker-entrypoint.sh

ENV PORT=8080
ENV DB_PATH=/data/ekart.db
ENV SEED_COUNT=150

USER appuser

EXPOSE 8080

ENTRYPOINT ["/app/docker-entrypoint.sh"]

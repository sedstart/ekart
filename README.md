# Webinar Demo App

Sample app scaffolded from the shared chat requirements:

- `frontend/`: React + Vite UI
- `backend/`: Go + Gin API

The flow is designed for performance testing demos with k6:

- register or login
- search and filter products
- view product details
- add/remove cart items
- checkout
- inspect order history

## Run backend

```bash
cd backend
go mod tidy
go run ./cmd/seed -count 150
go run .
```

Backend listens on `http://localhost:9090`.

## Backend hot reload with Air

Install Air once:

```bash
go install github.com/air-verse/air@latest
```

Then run the backend in watch mode:

```bash
cd backend
air
```

Air uses [backend/.air.toml](/Users/atmaramn/data/work/gh/sampleapps/ekart/backend/.air.toml:1) and rebuilds/restarts the Gin server whenever Go files change.

SQLite database defaults to `backend/webinar_demo.db`. Override it with `DB_PATH=/path/to/file.db`.

## Run frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend listens on `http://localhost:5173`.

In local development, Vite now proxies `/api` and `/healthz` to the backend on `http://localhost:9090`, so the frontend can use same-origin API paths.

## Run full stack with Docker Compose

```bash
docker compose up --build
```

This brings up:

- `backend`: Go + Gin API with SQLite persisted in a named Docker volume
- `nginx`: serves the built frontend and reverse proxies `/api` and `/healthz` to the backend
- `influxdb`: stores k6 time-series metrics
- `grafana`: comes preloaded with the bundled official k6 dashboard and the custom eKart dashboard

The app is available at `http://localhost:9090`.
Grafana is available at `http://localhost:9091` with `admin` / `admin`.

Notes:

- The backend container seeds the SQLite database automatically on first boot if the database file does not exist.
- The compose stack sets a development `JWT_SECRET`; change it before using this outside local/dev environments.
- The Nginx reverse proxy config lives in [nginx.conf](/Users/atmaramn/data/work/gh/sampleapps/ekart/nginx.conf:1).
- The backend image definition is in [backend/Dockerfile](/Users/atmaramn/data/work/gh/sampleapps/ekart/backend/Dockerfile:1).
- The frontend production image is in [frontend/Dockerfile](/Users/atmaramn/data/work/gh/sampleapps/ekart/frontend/Dockerfile:1).

## API shape

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `POST /api/auth/refresh`
- `GET /api/auth/me`
- `GET /api/products`
- `GET /api/products/:id`
- `GET /api/cart`
- `POST /api/cart/add`
- `POST /api/cart/remove`
- `POST /api/checkout`
- `GET /api/orders`
- `POST /api/upload/product-image`

## Seed products

```bash
cd backend
go run ./cmd/seed -count 150
```

- accepts `-count` from `100` to `200`
- recreates the product catalog in SQLite
- useful for building a realistic search and browse dataset for k6 runs

## Webinar flow

1. Show happy-path browse and checkout with a single user.
2. Run concurrent product search and cart traffic.
3. Spike `POST /api/checkout` and discuss latency, locking, and state handling.
4. Add k6 scenarios for auth, browse, cart, and checkout separately.

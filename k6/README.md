# k6 Webinar Scripts

These scripts are arranged to match the webinar flow for:

`Performance Testing Zero to Hero (Overview) - Part 1`

Default target:

- `http://34.226.192.62:9090`

Override for local runs:

```bash
BASE_URL=http://localhost:9090 k6 run k6/01-understanding-performance-candidates.js
```

The scripts use [users.csv](/Users/atmaramn/data/work/gh/sampleapps/ekart/k6/users.csv:1) for parameterized login data.

## Grafana + InfluxDB

The Docker Compose stack now includes:

- `influxdb` on `http://localhost:8086`
- `grafana` on `http://localhost:9091`

Grafana credentials:

- username: `admin`
- password: `admin`

A dashboard is preprovisioned:

- `eKart k6 Overview`
- `k6 Load Testing Results` (official published k6/Grafana dashboard, bundled in the repo and provisioned on startup)

Start the full stack:

```bash
docker compose up --build
```

Or include the optional k6 helper container profile:

```bash
docker compose --profile tools up --build
```

Send k6 metrics to InfluxDB from your machine:

```bash
k6 run --out influxdb=http://localhost:8086/k6 k6/07-running-load-test.js
```

Target local app:

```bash
BASE_URL=http://localhost:9090 k6 run --out influxdb=http://localhost:8086/k6 k6/07-running-load-test.js
```

Run from the compose k6 container:

```bash
docker compose run --rm k6 k6 run /scripts/07-running-load-test.js
```

Because the k6 service is preconfigured with:

- `BASE_URL=http://nginx`
- `K6_OUT=influxdb=http://influxdb:8086/k6`

You only need the script path inside that container.

## Suggested Webinar Sequence

0. `00-create-users.js`
What to show:
- seed login users from [users.csv](/Users/atmaramn/data/work/gh/sampleapps/ekart/k6/users.csv:1)
- prep the app before login-based scenarios
- safe to rerun because `409 user already exists` is treated as success by default

Run:

```bash
k6 run k6/00-create-users.js
BASE_URL=http://localhost:9090 k6 run k6/00-create-users.js
```

CSV columns used:
- `ValidEmail`
- `ValidPassword`
- `Name`

1. `01-understanding-performance-candidates.js`
What to show:
- identify candidate APIs
- smoke-check health and browse calls

Run:

```bash
k6 run --out influxdb=http://localhost:8086/k6 k6/01-understanding-performance-candidates.js
```

2. `02-different-types-of-performance-tests.js`
What to show:
- load vs stress vs spike in one script with separate scenarios
- compare latency and failure behavior as concurrency rises

Run:

```bash
k6 run --out influxdb=http://localhost:8086/k6 k6/02-different-types-of-performance-tests.js
```

3. `03-gathering-performance-requirements.js`
What to show:
- thresholds as executable performance requirements
- p95 goals for browse, login, cart, checkout

Run:

```bash
k6 run --out influxdb=http://localhost:8086/k6 k6/03-gathering-performance-requirements.js
```

4. `04-workload-modeling.js`
What to show:
- realistic traffic mix
- browse-heavy behavior with smaller cart/checkout/support slices

Run:

```bash
k6 run --out influxdb=http://localhost:8086/k6 k6/04-workload-modeling.js
```

5. `05-parametrisation-and-correlation.js`
What to show:
- CSV-driven login users
- correlation of live product IDs from product listing into cart and checkout

Run:

```bash
k6 run --out influxdb=http://localhost:8086/k6 k6/05-parametrisation-and-correlation.js
```

6. `06-think-time-and-pacing.js`
What to show:
- realistic user pauses
- pacing with `constant-arrival-rate`

Run:

```bash
k6 run --out influxdb=http://localhost:8086/k6 k6/06-think-time-and-pacing.js
```

7. `07-running-load-test.js`
What to show:
- your main “realistic shopper journey” load test
- ramp up, hold, ramp down

Run:

```bash
k6 run --out influxdb=http://localhost:8086/k6 k6/07-running-load-test.js
```

8. `08-monitoring-and-graphs.js`
What to show:
- separate tagged traffic for browse vs transactional activity
- use this while presenting monitoring dashboards and latency graphs

Run:

```bash
k6 run --out influxdb=http://localhost:8086/k6 k6/08-monitoring-and-graphs.js
```

9. `09-analysis-checkout-spike.js`
What to show:
- spike checkout pressure specifically
- ideal for discussing write contention, saturation, and failure analysis

Run:

```bash
k6 run --out influxdb=http://localhost:8086/k6 k6/09-analysis-checkout-spike.js
```

## Useful Environment Overrides

```bash
BASE_URL=http://localhost:9090
K6_OUT=influxdb=http://localhost:8086/k6
VUS=10
ITERS=5
RATE=12
TARGET_VUS=50
PAGE_LIMIT=9
THINK_TIME_MIN=1
THINK_TIME_MAX=4
```

Example:

```bash
BASE_URL=http://localhost:9090 TARGET_VUS=40 k6 run --out influxdb=http://localhost:8086/k6 k6/07-running-load-test.js
```

Strict create-user mode:

```bash
FAIL_ON_CONFLICT=true k6 run k6/00-create-users.js
```

## Notes

- Authentication is cookie-based, so each k6 VU keeps its own session cookie jar.
- Product IDs are correlated dynamically from the live catalog responses.
- Scripts are intentionally demo-oriented and readable for webinar walkthroughs.
- Dashboard queries rely on k6 tags like `transaction` and `endpoint`, which are already set in the shared API helper.

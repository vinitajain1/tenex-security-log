# Tenex Security Log
APP URL: https://tenex-security-log.vercel.app/

Backend API Service deployed on GCP

Full-stack security log analysis application SOC analysts for uploading log files, parsing entries, detecting request burst anomalies, and reviewing results in a React dashboard.

## Index

- [Functional Requirements](#functional-requirements)
- [Backend Design](#backend-design)
- [Anomaly Detection Algorithm](#anomaly-detection-algorithm)
- [Technologies](#technologies)
- [Run With Docker](#run-with-docker)
- [Run Locally](#run-locally)
- [Example Usage](#example-usage)
- [Useful Commands](#useful-commands)
- [Application Flow](#application-flow)

## Functional Requirements
Functional Requirements
1. Authentication
    - JWT authentication
2. Upload file
    - Web logs (supports .log file)
3. Show sensible learnings from the log file
    - Meta data about file
        - start time and end time
        - total log entries
        - Unique users count
        - unique ips count
        - time line chart / min
    - detail summary from raw data
        - Event type distribution. eg:
            -login: 5
            -file_access: 1
            -scan: 3
            -page_access: 1
        - success vs failure count, eg:
            -Success: 3
            -Failed: 7
        - top active users, eg:
            -alice → 5 events
            -bob → 2 events
        - top ips, eg:
            -203.0.113.45 → 5 events
            -192.0.2.19 → 3 events
4. Detect Anomaly
    - Burst spike detection


## Backend Design

The backend is structured around parser factory and anomaly detector strategy patterns, making it easy to add new file parsers or detection rules without rewriting the upload flow.

Excalidraw: [Open the backend class diagram in Excalidraw](https://excalidraw.com/#json=https%3A%2F%2Fraw.githubusercontent.com%2Fvinitajain1%2Ftenex-security-log%2Fmain%2Fdocs%2Fbackend-class-diagram.excalidraw).

## Anomaly Detection Algorithm

The current detector is `SuspiciousBurstDetector`, which detects source IPs making unusually many requests in a short time window.

1. **Baseline calculation**
    - The detector splits the full uploaded log file into `60` second buckets.
    - It counts how many requests occur in each bucket.
    - It calculates the average request count and standard deviation across those buckets.

2. **Sliding-window burst detection**
    - Logs are grouped by `src_ip`.
    - Each IP's logs are sorted by timestamp.
    - A sliding window counts how many requests the same IP made within `60` seconds.
    - If the count is greater than the threshold of `10`, that window is treated as a burst.

3. **Z-score confidence**
    - The detector calculates how unusual the burst is compared to the full-file baseline:

```text
z_score = (request_count_in_window - mean_requests_per_window) / standard_deviation
```

    - The z-score is mapped to a confidence score:

```text
z_score >= 5 -> 99
z_score >= 3 -> 85
z_score >= 2 -> 70
z_score >= 1 -> 50
otherwise    -> 20
```

4. **Severity**
    - If `z_score > 5`, severity is `HIGH`.
    - Otherwise, severity is `MEDIUM`.

5. **Merging overlapping bursts**
    - Sliding windows can overlap as more requests arrive.
    - If a new burst overlaps the currently active burst, the detector merges it into one `AnomalyFinding` instead of creating duplicate alerts.
    - The merged finding keeps the highest confidence and max z-score seen in that burst.

6. **Marked log entries**
    - Every log entry inside a detected burst is marked with:

```text
isBurstAnomaly = True
```

    - The frontend uses this field to highlight burst rows in red.


## Technologies

| Technology | Version | What It Achieves |
| --- | --- | --- |
| Python | 3.12 in Docker | Runs the backend application and log parsing/anomaly detection code. |
| Flask | 3.1.0 | Provides HTTP API routes for login and log file upload. |
| PyJWT | 2.10.1 | Creates JWT tokens for the local login flow. |
| React | 19.0.0 | Builds the interactive frontend UI. |
| Vite | 6.0.7 | Runs the frontend development server and builds the production frontend bundle. |
| TypeScript | 5.7.2 | Adds static typing to frontend data shapes and components. |
| Tailwind CSS | 3.4.17 | Provides utility classes for styling the dashboard. |
| Highcharts | 12.6.0 | Renders the request-count line chart. |
| Docker Compose | Compose v2 | Starts backend and frontend containers with one command. |

## Run With Docker

From the project root:

```bash
docker compose up --build
```

Open:

```text
Frontend: http://localhost:5173
Backend:  http://localhost:8000
```

Docker Compose starts two services:

- `backend`: Flask API on port `8000`
- `frontend`: Vite dev server on port `5173`

Inside Docker, the frontend proxies API requests to:

```text
http://backend:8000
```

That value is set in `docker-compose.yml` as `VITE_BACKEND_PROXY_TARGET`.

Stop the containers:

```bash
docker compose down
```

## Run Locally

Start the backend:

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip3 install -r requirements.txt
gunicorn app:app
```

By default, `backend/gunicorn.conf.py` binds Gunicorn to:

```text
127.0.0.1:8000
```

It also enables reloads for local development, so backend code changes restart the worker automatically.

Start the frontend in another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open:

```text
http://localhost:5173
```

During local development, Vite proxies `/login` and `/upload_file` to:

```text
http://localhost:8000
```

## Example Usage

After starting the app with Docker or the local commands above, open:

```text
http://localhost:5173
```

Use these local test credentials:

```text
Username: TENEXROCKS
Password: 10XROCKS
```

After signing in, upload the sample log file from:

```text
test-example-files/test.log
```

The app parses the file, detects request burst anomalies, displays a request-count chart, and highlights burst log entries in red.

Additional burst detector test files:

- `test-example-files/burst-single-ip.log`: one source IP exceeds the burst threshold.
- `test-example-files/multi-ip-one-burst.log`: multiple source IPs are present, but only one bursts.
- `test-example-files/no-burst-spaced-requests.log`: requests are spaced out and should not create a burst anomaly.
- `test-example-files/threshold-boundary-no-burst.log`: exactly reaches the threshold and should not create a burst anomaly.

## Useful Commands

Frontend build:

```bash
cd frontend
npm run build
```

Backend smoke check:

```bash
curl http://localhost:8000/
```

Expected response:

```json
{"message":"Hello from TENEX SECURITY SERVICES"}
```

Login check:

```bash
curl -X POST http://localhost:8000/login \
  -H "Content-Type: application/json" \
  -d '{"username":"vinita","password":"vinita"}'
```

## Application Flow

1. Sign in from the React frontend.
2. Upload a `.log` file.
3. Flask parses the uploaded file in memory.
4. The anomaly detection strategy marks burst entries.
5. The frontend displays summary cards, anomaly cards, a Highcharts line chart, and a log table with burst rows highlighted.

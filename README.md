# Tenex Security Log

Full-stack security log analysis application for uploading log files, parsing entries, detecting request burst anomalies, and reviewing results in a React dashboard.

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
pip install -r requirements.txt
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
Username: vinita
Password: vinita
```

After signing in, upload the sample log file from:

```text
test-example-files/test.log
```

The app parses the file, detects request burst anomalies, displays a request-count chart, and highlights burst log entries in red.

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

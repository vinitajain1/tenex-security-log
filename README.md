# Tenex Security Log

Full-stack starter for a security log application.

## Stack

- Frontend: React, TypeScript, Tailwind CSS, Vite
- Backend: Python, Flask
- Storage: None. Uploaded files are parsed in memory and results are returned immediately.

## Setup

Run both apps with Docker:

```bash
docker compose up --build
```

Open `http://localhost:5173` for the frontend. The backend is available at `http://localhost:8000`.

Copy the example environment file:

```bash
cp .env.example .env
```

Run the backend:

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
flask --app wsgi run --debug
```

Or run the backend with Gunicorn auto-reload:

```bash
cd backend
source venv/bin/activate
gunicorn app:app
```

`backend/gunicorn.conf.py` enables reloads by default for local development. After starting Gunicorn once with this config, API code changes restart the worker automatically.

Run the frontend:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The frontend proxies `/api` requests to Flask on `http://localhost:5000`.

## Health Check

Backend:

```bash
curl http://localhost:5000/api/health
```

Through Vite:

```bash
curl http://localhost:5173/api/health
```

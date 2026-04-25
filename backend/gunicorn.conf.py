import os

bind = os.getenv("GUNICORN_BIND", "127.0.0.1:8000")
workers = int(os.getenv("GUNICORN_WORKERS", "1"))

reload = os.getenv("GUNICORN_RELOAD", "true").lower() in {"1", "true", "yes", "on"}
reload_engine = "auto"

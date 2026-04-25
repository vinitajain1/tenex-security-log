# Python image to use
FROM python:3.12-slim.

ENV PYTHONDONTWRITEBYTECODE=1
#Makes Python logs appear immediately in Docker logs instead of being buffered.
ENV PYTHONUNBUFFERED=1

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000

CMD ["gunicorn", "--bind", "0.0.0.0:8080", "app:app"]
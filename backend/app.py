from flask import Flask, jsonify
from flask_cors import CORS

from routes.auth_routes import auth_routes
from routes.upload_routes import upload_routes


def create_app() -> Flask:
    """Create and configure the Flask application."""
    app = Flask(__name__)
    CORS(app)

    app.register_blueprint(auth_routes)
    app.register_blueprint(upload_routes)

    @app.get("/")
    def home():
        """Basic service check while the API is being built out."""
        return jsonify({"message": "Hello from TENEX SECURITY SERVICES"})

    @app.get("/api/health")
    def health():
        """Report API availability without checking external dependencies."""
        return jsonify({"service": "tenex-security-log-api", "status": "ok"})

    return app


app = create_app()

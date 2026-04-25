from flask import Blueprint, jsonify, request

from services.auth_service import authenticate_user

auth_routes = Blueprint("auth_routes", __name__)


@auth_routes.post("/login")
def login():
    """Authenticate a user and return a JWT for local testing."""
    data = request.get_json() or {}
    token = authenticate_user(data.get("username"), data.get("password"))

    if token:
        return jsonify({"token": token})

    return jsonify({"message": "Invalid username or password"}), 401

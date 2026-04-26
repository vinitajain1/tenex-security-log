from flask import Blueprint, jsonify, request

from services.auth_service import validate_authorization_header
from services.log_analysis_service import log_analysis_service

upload_routes = Blueprint("upload_routes", __name__)


@upload_routes.post("/upload_file")
def upload_file():
    """Accept an uploaded log file, analyze it, and return the result JSON."""
    is_authorized, error_message = validate_authorization_header(
        request.headers.get("Authorization")
    )
    if not is_authorized:
        return jsonify({"message": error_message}), 401

    uploaded_file = request.files.get("file")
    result, status_code = log_analysis_service(uploaded_file)

    return jsonify(result), status_code

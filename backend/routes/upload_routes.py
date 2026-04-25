from flask import Blueprint, jsonify, request

from services.log_analysis_service import log_analysis_service

upload_routes = Blueprint("upload_routes", __name__)


@upload_routes.post("/upload_file")
def upload_file():
    """Accept an uploaded log file, analyze it, and return the result JSON."""
    uploaded_file = request.files.get("file")
    result, status_code = log_analysis_service(uploaded_file)

    return jsonify(result), status_code

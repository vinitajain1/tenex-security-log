"""Coordinate uploaded log parsing and in-memory analysis."""

from dataclasses import fields, is_dataclass
from datetime import datetime
from pathlib import Path
from typing import Any

from parsers.parser_factory import ParserFactory


def log_analysis_service(file) -> tuple[dict[str, Any], int]:
    """Parse an uploaded log file and return the parsed results immediately."""
    if file is None:
        return {"message": "No file was uploaded."}, 400

    file_name = getattr(file, "filename", "")
    if not file_name:
        return {"message": "Uploaded file must have a filename."}, 400

    try:
        # 1. Get file extension.
        file_extension = _get_file_extension(file_name)

        # 2. Get the parser from factory.
        parser = ParserFactory.get_parser(file_extension)
    except ValueError as error:
        return {"message": str(error)}, 400

    try:
        # 3. Call the parse method.
        parsed_records = parser.parse(_read_uploaded_file(file), file_name)
    except ValueError as error:
        return {"message": str(error)}, 400

    return _to_response_payload(parsed_records, file_name), 200


def _get_file_extension(file_name: str) -> str:
    return Path(file_name).suffix.lower().lstrip(".")


def _read_uploaded_file(file) -> str:
    file_content = file.read()

    if isinstance(file_content, bytes):
        return file_content.decode("utf-8")

    return file_content


def _safe_count(records) -> int:
    try:
        return len(records)
    except TypeError:
        return 0


def _to_response_payload(parsed_records, file_name: str) -> dict[str, Any]:
    if is_dataclass(parsed_records):
        return _to_json_ready(parsed_records)

    return {
        "file_name": file_name,
        "record_count": _safe_count(parsed_records),
        "records": parsed_records,
    }


def _to_json_ready(value):
    if is_dataclass(value):
        return {field.name: _to_json_ready(getattr(value, field.name)) for field in fields(value)}

    if isinstance(value, datetime):
        return value.isoformat()

    if isinstance(value, list):
        return [_to_json_ready(item) for item in value]

    if isinstance(value, tuple):
        return [_to_json_ready(item) for item in value]

    if isinstance(value, dict):
        return {key: _to_json_ready(item) for key, item in value.items()}

    return value

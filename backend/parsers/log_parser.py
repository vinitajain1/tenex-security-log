"""Parser for plain text key-value security logs."""

import shlex
from collections import Counter, defaultdict
from datetime import datetime
from pathlib import Path

from parsers.base_parser import BaseParser
from data_model.log_entry import LogEntry, FileMetadata, LogSummary
from services.anomaly_service import detect_anomalies


class LogParser(BaseParser):
    """Parser for plain text .log files."""

    def parse(self, file_content, filename=None):
        """Parse .log file content into the log-entry data model."""

        entries = []
        for line_number, raw_line in enumerate(file_content.splitlines(), start=1):
            raw_line = raw_line.strip()
            if not raw_line:
                continue

            entries.append(_parse_line(raw_line, line_number))

        users = [entry.user for entry in entries if entry.user]
        source_ips = [entry.src_ip for entry in entries if entry.src_ip]
        event_types = Counter(entry.event_type for entry in entries if entry.event_type)
        statuses = Counter(entry.status for entry in entries if entry.status)
        
        metadata = FileMetadata(
            filename=filename or "uploaded.log",
            total_entries=len(entries),
            unique_users=len(set(users)),
            unique_src_ips=len(set(source_ips)),
        )
        anomalies,updatedLogs = detect_anomalies(entries)
        return LogSummary(
            metadata=metadata,
            event_type_counts=dict(event_types),
            success_count=statuses.get("success", 0),
            failure_count=statuses.get("failed", 0),
            top_active_users=Counter(users).most_common(5),
            top_source_ips=Counter(source_ips).most_common(5),
            request_counts_per_min=_count_requests_per_min(entries),
            anomalies=anomalies,
            logs=updatedLogs
        )


def _parse_line(raw_line, line_number):
    parts = shlex.split(raw_line)
    if not parts:
        raise ValueError(f"Line {line_number} is empty.")

    timestamp = _parse_timestamp(parts[0], line_number)
    fields = _parse_key_value_fields(parts[1:])

    return LogEntry(
        timestamp=timestamp,
        user=_empty_to_none(fields.get("user")),
        src_ip=fields.get("src_ip", ""),
        event_type=fields.get("event", ""),
        status=fields.get("status", ""),
        url=fields.get("url", ""),
        http_method=_empty_to_none(fields.get("method")),
        status_code=fields.get("status_code", ""),
        user_agent=fields.get("agent", ""),
        raw_message=raw_line,
        isBurstAnomaly=False
    )


def _parse_timestamp(value, line_number):
    try:
        return datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError as error:
        raise ValueError(f"Line {line_number} has an invalid timestamp.") from error


def _parse_key_value_fields(parts):
    fields = {}

    for part in parts:
        if "=" not in part:
            continue

        key, value = part.split("=", 1)
        fields[key] = value

    return fields


def _empty_to_none(value):
    return value if value else None


def _count_requests_per_min(entries):
    request_counts = defaultdict(int)
    for entry in entries:
        minute_key = entry.timestamp.replace(second=0, microsecond=0)
        request_counts[minute_key] += 1
    return sorted(request_counts.items())

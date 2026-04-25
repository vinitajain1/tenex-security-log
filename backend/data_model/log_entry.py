from dataclasses import dataclass
from datetime import datetime
from typing import Dict, List, Optional, Tuple


@dataclass
class LogEntry:
    timestamp: datetime
    user: Optional[str]
    src_ip: str
    event_type: str
    status: str
    url: str
    http_method: Optional[str]
    status_code: str
    user_agent: str
    raw_message: str
    isBurstAnomaly: bool


@dataclass
class FileMetadata:
    filename: str
    total_entries: int
    unique_users: int
    unique_src_ips: int



@dataclass
class AnomalyFinding:
    anomaly_type: str
    severity: str
    confidence:float
    description: str
    affected_entries: List[LogEntry]


@dataclass
class LogSummary:
    metadata: FileMetadata
    event_type_counts: Dict[str, int]
    success_count: int
    failure_count: int
    top_active_users: List[Tuple[str, int]]
    top_source_ips: List[Tuple[str, int]]
    request_counts_per_min: List[Tuple[str, int]]
    anomalies: List[AnomalyFinding]
    logs: List[LogEntry]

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


@dataclass
class FileMetadata:
    filename: str
    total_entries: int
    unique_users: int
    unique_src_ips: int


@dataclass
class LogSummary:
    metadata: FileMetadata
    event_type_counts: Dict[str, int]
    success_count: int
    failure_count: int
    top_active_users: List[Tuple[str, int]]
    top_source_ips: List[Tuple[str, int]]

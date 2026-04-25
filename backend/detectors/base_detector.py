"""Base contract for anomaly detection strategies."""

from abc import ABC, abstractmethod
from dataclasses import dataclass
from typing import Any, Dict, Iterable, List

from data_model.log_entry import LogEntry, AnomalyFinding


class BaseDetector(ABC):
    """Strategy interface for log anomaly detectors."""

    name: str
    anomaly_type: str

    @abstractmethod
    def detect(self, entries: Iterable[LogEntry]) -> List[AnomalyFinding]:
        """Return anomaly findings for the supplied log entries."""

"""Base contract for anomaly detection strategies."""

from abc import ABC, abstractmethod
from typing import Iterable, List, Tuple

from data_model.log_entry import LogEntry, AnomalyFinding


class BaseDetector(ABC):
    """Strategy interface for log anomaly detectors."""

    name: str
    anomaly_type: str

    @abstractmethod
    def detect(self, entries: Iterable[LogEntry]) -> Tuple[List[AnomalyFinding], List[LogEntry]]:
        """Return anomaly findings and any log entries updated by the strategy."""

"""Run anomaly detection strategies against parsed log entries."""

from typing import Iterable, List

from data_model.log_entry import LogEntry, AnomalyFinding
from detectors.suspicious_login_detector import SuspiciousLoginDetector


DEFAULT_DETECTORS = (
    SuspiciousLoginDetector(),
)


class AnomalyDetectionContext:
    """Context that applies a set of anomaly detection strategies."""

    def __init__(self, detectors = DEFAULT_DETECTORS) -> None:
        self.detectors = detectors

    def detect(self, entries: Iterable[LogEntry]) -> List[AnomalyFinding]:
        entry_list = list(entries)
        findings: List[AnomalyFinding] = []

        for detector in self.detectors:
            findings.extend(detector.detect(entry_list))

        return findings


def detect_anomalies(entries: Iterable[LogEntry]) -> List[AnomalyFinding]:
    """Run all configured anomaly detection strategies."""
    return AnomalyDetectionContext().detect(entries)

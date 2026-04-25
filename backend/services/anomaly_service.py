"""Run anomaly detection strategies against parsed log entries."""

from typing import Iterable, List, Tuple

from data_model.log_entry import LogEntry, AnomalyFinding
from detectors.suspicious_burst_detector import SuspiciousBurstDetector


DEFAULT_DETECTORS = (
    SuspiciousBurstDetector(),
)


class AnomalyDetectionContext:
    """Context that applies a set of anomaly detection strategies."""

    def __init__(self, detectors = DEFAULT_DETECTORS) -> None:
        self.detectors = detectors

    def detect(self, entries: Iterable[LogEntry]) -> Tuple[List[AnomalyFinding], List[LogEntry]]:
        findings: List[AnomalyFinding] = []

        for detector in self.detectors:
            entry_list = list(entries)
            detector_findings, entry_list = detector.detect(entry_list)
            findings.extend(detector_findings)

        return findings, entry_list


def detect_anomalies(entries: Iterable[LogEntry]) -> Tuple[List[AnomalyFinding], List[LogEntry]]:
    """Run all configured anomaly detection strategies."""
    return AnomalyDetectionContext().detect(entries)

"""Detect suspicious login sequences."""

from collections import defaultdict, deque
from datetime import timedelta
from typing import Deque, Dict, Iterable, List, Optional, Tuple

from data_model.log_entry import LogEntry, AnomalyFinding
from detectors.base_detector import BaseDetector


WINDOW = 60
THRESHOLD = 5 

class SuspiciousLoginDetector(BaseDetector):
    """Detect failed logins followed by success for the same user and source IP."""

    name = "suspicious_login_detector"
    anomaly_type = "suspicious_login"

    def __init__(self, window: timedelta = WINDOW, threshold: int = THRESHOLD) -> None:
        self.window = window
        self.threshold = threshold

    def detect(self, entries: Iterable[LogEntry]) -> List[AnomalyFinding]:
        entries_by_ip = defaultdict(list)

        for log in entries:
            entries_by_ip[log.src_ip].append(log)

        findings = []
        seen_windows = set()

        for src_ip, logs in entries_by_ip.items():
            logs.sort(key=lambda log: log.timestamp)

            left = 0

            for right in range(len(logs)):
                while (
                    logs[right].timestamp - logs[left].timestamp
                ).total_seconds() > self.window:
                    left += 1

                count = right - left + 1

                if count > self.threshold:
                    confidence = self.calculate_burst_confidence(count)

                    for i in range(left, right + 1):
                        logs[i].is_suspicious = True

                    window_key = (
                        src_ip,
                        logs[left].timestamp,
                        logs[right].timestamp,
                    )

                    if window_key not in seen_windows:
                        seen_windows.add(window_key)

                        findings.append(
                            AnomalyFinding(
                                anomaly_type="UNUSUAL_REQUEST_BURST",
                                severity="MEDIUM" if confidence < 80 else "HIGH",
                                confidence=confidence,
                                description=(
                                    f"{src_ip} made {count} requests within "
                                    f"{self.window} seconds. Threshold is {self.threshold}."
                                ),
                                affected_entries=logs[left:right + 1],
                            )
                        )

        return findings
    
    def calculate_burst_confidence(self,count: int) -> int:
        ratio = count / self.threshold

        if ratio >= 3:
            return 95
        elif ratio >= 2:
            return 80
        elif ratio >= 1.5:
            return 65
        elif ratio > 1:
            return 50

        return 0


                    

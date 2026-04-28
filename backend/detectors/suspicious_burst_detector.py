from collections import defaultdict
from datetime import timedelta
from typing import Iterable, List, Tuple
from detectors.base_detector import BaseDetector
from data_model.log_entry import LogEntry, AnomalyFinding
import math
import statistics

'''
Check for Ips making too many requests in a short time window
'''

class SuspiciousBurstDetector(BaseDetector):
    """
    Detects anomalies using Z-Score statistical analysis. 
    It calculates a baseline of 'normal' activity across the entire log file 
    to make the confidence score adaptive to different environments. 
    """

    name = "adaptive_zscore_burst_detector"
    anomaly_type = "suspicious_burst"

    def __init__(self, window: int = 60, threshold: int = 10) -> None:
        self.window = window  # Evaluation window in seconds
        self.threshold = threshold

    def detect(self, entries: List[LogEntry]) -> Tuple[List[AnomalyFinding], List[LogEntry]]:
        if not entries:
            return [], []

        # 1. Calculate Global Baseline Statistics
        # We bucket all requests into 'self.window' intervals to find the global mean/std_dev
        global_counts = defaultdict(int)
        start_time = min(log.timestamp for log in entries)
        
        for log in entries:
            # Create a bucket key based on the window size
            offset = int((log.timestamp - start_time).total_seconds() // self.window)
            global_counts[offset] += 1
        
        counts_list = list(global_counts.values())
        mean_freq = statistics.mean(counts_list) if counts_list else 0
        std_dev = statistics.stdev(counts_list) if len(counts_list) > 1 else 1

        # 2. Process Logs by IP
        entries_by_ip = defaultdict(list)
        for log in entries:
            entries_by_ip[log.src_ip].append(log)

        all_findings = []

        for src_ip, logs in entries_by_ip.items():
            logs.sort(key=lambda log: log.timestamp)
            active_finding = None
            left = 0

            for right in range(len(logs)):
                while (logs[right].timestamp - logs[left].timestamp).total_seconds() > self.window:
                    left += 1

                current_count = right - left + 1

                # 3. Apply Threshold and Calculate Z-Score
                if current_count > self.threshold:
                    # Z-Score formula: (Value - Mean) / Standard Deviation
                    z_score = (current_count - mean_freq) / std_dev
                    confidence = self.map_zscore_to_confidence(z_score)

                    start_ts = logs[left].timestamp
                    end_ts = logs[right].timestamp
                    
                    # 4. Merging Logic
                    if active_finding and start_ts <= active_finding.end_time:
                        active_finding.end_time = end_ts
                        active_finding.confidence = max(active_finding.confidence, confidence)
                        active_finding.max_z_score = max(getattr(active_finding, 'max_z_score', 0), z_score)
                        
                        for log in logs[left : right + 1]:
                            if not getattr(log, 'isBurstAnomaly', False):
                                log.isBurstAnomaly = True
                                active_finding.affected_entries.append(log)
                    else:
                        active_finding = AnomalyFinding(
                            anomaly_type="UNUSUAL_REQUEST_BURST",
                            severity="HIGH" if z_score > 5 else "MEDIUM",
                            confidence=confidence,
                            description="",
                            affected_entries=[],
                        )
                        active_finding.confidence = confidence
                        active_finding.start_time = start_ts
                        active_finding.end_time = end_ts
                        active_finding.max_z_score = z_score
                        
                        for log in logs[left : right + 1]:
                            log.isBurstAnomaly = True
                            active_finding.affected_entries.append(log)
                        
                        all_findings.append(active_finding)

            # 5. Finalize adaptive descriptions
            for finding in all_findings:
                if not finding.description:
                    finding.description = (
                        f"IP {src_ip} showed extreme activity (Z-Score: {finding.max_z_score:.2f}). "
                        f"The burst of {len(finding.affected_entries)} requests is "
                        f"higher than the threshold of {self.threshold}. File average is {mean_freq:.2f} per window."
                    )

        return all_findings, entries

    def map_zscore_to_confidence(self, z_score: float) -> int:
        """
        Maps a Z-Score to a 0-100 confidence score.
        Z > 5: Extreme Outlier (99% confidence)
        Z > 3: Likely Anomaly (85% confidence)
        Z > 1: Potential Anomaly (50% confidence)
        """
        if z_score >= 5: return 99
        if z_score >= 3: return 85
        if z_score >= 2: return 70
        if z_score >= 1: return 50
        return 20

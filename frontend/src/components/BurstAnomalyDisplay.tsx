import { AnomalyFinding, LogEntry } from '../services/api';

type BurstAnomalyDisplayProps = {
  anomalies?: AnomalyFinding[];
};

function isBurstAnomaly(anomaly: AnomalyFinding) {
  return anomaly.anomaly_type.toUpperCase() === 'UNUSUAL_REQUEST_BURST';
}

function formatTime(value?: string) {
  if (!value) {
    return 'Unknown';
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function getPrimarySource(entries: LogEntry[]) {
  return entries[0]?.src_ip ?? 'Unknown source';
}

function getWindowLabel(entries: LogEntry[]) {
  if (entries.length === 0) {
    return 'No affected entries';
  }

  return `${formatTime(entries[0].timestamp)} - ${formatTime(entries[entries.length - 1].timestamp)}`;
}

function getSeverityClass(severity: string) {
  if (severity.toUpperCase() === 'HIGH') {
    return 'border-red-200 bg-red-50 text-red-700';
  }

  if (severity.toUpperCase() === 'MEDIUM') {
    return 'border-amber-200 bg-amber-50 text-amber-800';
  }

  return 'border-zinc-200 bg-zinc-50 text-zinc-700';
}

export function BurstAnomalyDisplay({ anomalies = [] }: BurstAnomalyDisplayProps) {
  const burstAnomalies = anomalies.filter(isBurstAnomaly);

  return (
    <div className="rounded-lg border border-zinc-200 p-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="text-sm font-semibold text-zinc-950">Burst anomalies</h3>
          <p className="mt-1 text-sm text-zinc-500">
            {burstAnomalies.length > 0
              ? `${burstAnomalies.length.toLocaleString()} burst alert${
                  burstAnomalies.length === 1 ? '' : 's'
                } detected`
              : 'No request bursts detected.'}
          </p>
        </div>
        <span className="w-fit rounded-full border border-zinc-200 px-3 py-1 text-xs font-medium text-zinc-600">
          {burstAnomalies.length.toLocaleString()} total
        </span>
      </div>

      {burstAnomalies.length > 0 ? (
        <div className="mt-4 space-y-3">
          {burstAnomalies.map((anomaly, index) => {
            const affectedEntries = anomaly.affected_entries ?? [];

            return (
              <article
                className="rounded-lg border border-zinc-200 bg-zinc-50 p-4"
                key={`${anomaly.anomaly_type}-${index}`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-zinc-950">
                      {getPrimarySource(affectedEntries)}
                    </p>
                    <p className="mt-1 text-sm text-zinc-600">{anomaly.description}</p>
                  </div>
                  <span
                    className={`w-fit rounded-full border px-3 py-1 text-xs font-semibold ${getSeverityClass(
                      anomaly.severity,
                    )}`}
                  >
                    {anomaly.severity}
                  </span>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-[0.12em] text-zinc-500">
                      Requests
                    </p>
                    <p className="mt-1 text-lg font-semibold text-zinc-950">
                      {affectedEntries.length.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium uppercase tracking-[0.12em] text-zinc-500">
                      Confidence
                    </p>
                    <p className="mt-1 text-lg font-semibold text-zinc-950">
                      {typeof anomaly.confidence === 'number' ? `${anomaly.confidence}%` : 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium uppercase tracking-[0.12em] text-zinc-500">
                      Window
                    </p>
                    <p className="mt-1 text-sm font-semibold text-zinc-950">
                      {getWindowLabel(affectedEntries)}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="mt-4 rounded-lg border border-dashed border-zinc-300 bg-zinc-50 px-4 py-8 text-center">
          <p className="text-sm text-zinc-500">No burst anomaly records in this result.</p>
        </div>
      )}
    </div>
  );
}

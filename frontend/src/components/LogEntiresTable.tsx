import { LogEntry } from '../services/api'; 

type LogEntriesTableProps = {
  logs?: LogEntry[];
}

function formatTimestamp(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString([], {
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function isBurstEntry(entry: LogEntry) {
  return Boolean(entry.isBurstAnomaly || entry.isBurst);
}

export function LogEntriesTable({ logs = [] }: LogEntriesTableProps) {
  return (
    <div className="rounded-lg border border-zinc-200 p-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="text-sm font-semibold text-zinc-950">Log entries</h3>
          <p className="mt-1 text-sm text-zinc-500">
            {logs.length > 0
              ? `${logs.length.toLocaleString()} parsed entr${logs.length === 1 ? 'y' : 'ies'}`
              : 'No log entries found.'}
          </p>
        </div>
        <span className="w-fit rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-medium text-red-700">
          Red rows are burst anomalies
        </span>
      </div>

      {logs.length > 0 ? (
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full border-separate border-spacing-0 text-left text-sm">
            <thead>
              <tr className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-500">
                <th className="border-b border-zinc-200 px-3 py-2">Time</th>
                <th className="border-b border-zinc-200 px-3 py-2">Source IP</th>
                <th className="border-b border-zinc-200 px-3 py-2">User</th>
                <th className="border-b border-zinc-200 px-3 py-2">Event</th>
                <th className="border-b border-zinc-200 px-3 py-2">Status</th>
                <th className="border-b border-zinc-200 px-3 py-2">Method</th>
                <th className="border-b border-zinc-200 px-3 py-2">URL</th>
                <th className="border-b border-zinc-200 px-3 py-2">Code</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((entry, index) => {
                const isBurst = isBurstEntry(entry);

                return (
                  <tr
                    className={
                      isBurst
                        ? 'bg-red-50 text-red-950'
                        : index % 2 === 0
                          ? 'bg-white text-zinc-700'
                          : 'bg-zinc-50 text-zinc-700'
                    }
                    key={`${entry.timestamp}-${entry.src_ip}-${entry.url}-${index}`}
                  >
                    <td className="whitespace-nowrap border-b border-zinc-100 px-3 py-2">
                      {formatTimestamp(entry.timestamp)}
                    </td>
                    <td className="whitespace-nowrap border-b border-zinc-100 px-3 py-2 font-medium">
                      {entry.src_ip || 'N/A'}
                    </td>
                    <td className="whitespace-nowrap border-b border-zinc-100 px-3 py-2">
                      {entry.user || 'Unknown'}
                    </td>
                    <td className="whitespace-nowrap border-b border-zinc-100 px-3 py-2">
                      {entry.event_type || 'N/A'}
                    </td>
                    <td className="whitespace-nowrap border-b border-zinc-100 px-3 py-2">
                      {entry.status || 'N/A'}
                    </td>
                    <td className="whitespace-nowrap border-b border-zinc-100 px-3 py-2">
                      {entry.http_method || 'N/A'}
                    </td>
                    <td className="max-w-[18rem] truncate border-b border-zinc-100 px-3 py-2">
                      {entry.url || 'N/A'}
                    </td>
                    <td className="whitespace-nowrap border-b border-zinc-100 px-3 py-2">
                      {entry.status_code || 'N/A'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-4 rounded-lg border border-dashed border-zinc-300 bg-zinc-50 px-4 py-8 text-center">
          <p className="text-sm text-zinc-500">Upload a log file to populate the table.</p>
        </div>
      )}
    </div>
  );
}

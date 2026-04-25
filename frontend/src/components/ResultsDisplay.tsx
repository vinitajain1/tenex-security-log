import { AnalysisResult } from '../services/api';
import { RequestLineChart } from './RequestLineChart';

type ResultsDisplayProps = {
  result?: AnalysisResult | null;
  isLoading?: boolean;
};

function formatCount(value: unknown) {
  return typeof value === 'number' ? value.toLocaleString() : '0';
}

function normalizeList(value: unknown): [string, number][] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter(
    (item): item is [string, number] =>
      Array.isArray(item) && typeof item[0] === 'string' && typeof item[1] === 'number',
  );
}

function ResultList({ title, items }: { title: string; items: [string, number][] }) {
  return (
    <div className="rounded-lg border border-zinc-200 p-4">
      <h3 className="text-sm font-semibold text-zinc-950">{title}</h3>
      {items.length > 0 ? (
        <ul className="mt-3 space-y-2">
          {items.map(([label, count]) => (
            <li className="flex items-center justify-between gap-4 text-sm" key={label}>
              <span className="truncate text-zinc-700">{label}</span>
              <span className="font-semibold text-zinc-950">{count.toLocaleString()}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-zinc-500">No entries found.</p>
      )}
    </div>
  );
}

export function ResultsDisplay({ result, isLoading = false }: ResultsDisplayProps) {
  const metadata = result?.metadata;
  const topUsers = normalizeList(result?.top_active_users);
  const topIps = normalizeList(result?.top_source_ips);
  const eventCounts = Object.entries(result?.event_type_counts ?? {});
  const fileName = metadata?.filename ?? result?.file_name ?? 'Awaiting upload';
  const totalEntries = metadata?.total_entries ?? result?.record_count;

  return (
    <section className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm lg:col-span-2">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-teal-700">
            Results
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-zinc-950">Analysis summary</h2>
          <p className="mt-2 text-sm text-zinc-500">{fileName}</p>
        </div>
        {isLoading ? (
          <span className="inline-flex w-fit rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">
            Processing
          </span>
        ) : null}
      </div>

      {result ? (
        <div className="mt-6 space-y-6">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-zinc-200 p-4">
              <p className="text-xs font-medium uppercase tracking-[0.12em] text-zinc-500">
                Entries
              </p>
              <p className="mt-2 text-2xl font-semibold text-zinc-950">{formatCount(totalEntries)}</p>
            </div>
            <div className="rounded-lg border border-zinc-200 p-4">
              <p className="text-xs font-medium uppercase tracking-[0.12em] text-zinc-500">
                Users
              </p>
              <p className="mt-2 text-2xl font-semibold text-zinc-950">
                {formatCount(metadata?.unique_users)}
              </p>
            </div>
            <div className="rounded-lg border border-zinc-200 p-4">
              <p className="text-xs font-medium uppercase tracking-[0.12em] text-zinc-500">
                Source IPs
              </p>
              <p className="mt-2 text-2xl font-semibold text-zinc-950">
                {formatCount(metadata?.unique_src_ips)}
              </p>
            </div>
            <div className="rounded-lg border border-zinc-200 p-4">
              <p className="text-xs font-medium uppercase tracking-[0.12em] text-zinc-500">
                Failures
              </p>
              <p className="mt-2 text-2xl font-semibold text-zinc-950">
                {formatCount(result.failure_count)}
              </p>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <ResultList title="Top active users" items={topUsers} />
            <ResultList title="Top source IPs" items={topIps} />
            <div className="rounded-lg border border-zinc-200 p-4">
              <h3 className="text-sm font-semibold text-zinc-950">Event types</h3>
              {eventCounts.length > 0 ? (
                <ul className="mt-3 space-y-2">
                  {eventCounts.map(([eventType, count]) => (
                    <li className="flex items-center justify-between gap-4 text-sm" key={eventType}>
                      <span className="truncate text-zinc-700">{eventType}</span>
                      <span className="font-semibold text-zinc-950">{count.toLocaleString()}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-zinc-500">No event types found.</p>
              )}
            </div>
          </div>

          <RequestLineChart data={result.request_counts_per_second} />
        </div>
      ) : (
        <div className="mt-6 rounded-lg border border-dashed border-zinc-300 bg-zinc-50 px-4 py-10 text-center">
          <p className="text-sm font-medium text-zinc-700">Upload a log file to see results.</p>
        </div>
      )}
    </section>
  );
}

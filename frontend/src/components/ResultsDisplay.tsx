import { AnalysisResult } from '../services/api';
import { BurstAnomalyDisplay } from './BurstAnomalyDisplay';
import { RequestLineChart } from './RequestLineChart';
import { SummaryCard } from './SummaryCard';
import {TopkCounterCard} from './TopkCounterCard'
import {LogEntriesTable} from './LogEntiresTable'

type ResultsDisplayProps = {
  result?: AnalysisResult | null;
  isLoading?: boolean;
};

function normalizeList(value: unknown): [string, number][] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter(
    (item): item is [string, number] =>
      Array.isArray(item) && typeof item[0] === 'string' && typeof item[1] === 'number',
  );
}

export function ResultsDisplay({ result, isLoading = false }: ResultsDisplayProps) {
  const metadata = result?.metadata;
  const topUsers = normalizeList(result?.top_active_users);
  const topIps = normalizeList(result?.top_source_ips);
  const eventCounts = Object.entries(result?.event_type_counts ?? {});
  const fileName = metadata?.filename ?? 'Awaiting upload';
  const totalEntries = metadata?.total_entries ?? 0;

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
          <RequestLineChart data={result.request_counts_per_min} />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <SummaryCard title='Entires' value={totalEntries}/>
            <SummaryCard title='Users' value={metadata?.unique_users}/>
            <SummaryCard title='Source IPs' value={metadata?.unique_src_ips}/>
            <SummaryCard title='Failures' value={result.failure_count}/>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <TopkCounterCard title="Top active users" items={topUsers} />
            <TopkCounterCard title="Top source IPs" items={topIps} />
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

          <BurstAnomalyDisplay anomalies={result.anomalies} />

          <LogEntriesTable logs={result.logs} />
        </div>
      ) : (
        <div className="mt-6 rounded-lg border border-dashed border-zinc-300 bg-zinc-50 px-4 py-10 text-center">
          <p className="text-sm font-medium text-zinc-700">Upload a log file to see results.</p>
        </div>
      )}
    </section>
  );
}

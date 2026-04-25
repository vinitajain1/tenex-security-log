type TopkCounterCardProps = {
    title: string
    items: [string, number][]
}

export function TopkCounterCard(topkCounterCardProps: TopkCounterCardProps) {
  return (
    <div className="rounded-lg border border-zinc-200 p-4">
      <h3 className="text-sm font-semibold text-zinc-950">{topkCounterCardProps.title}</h3>
      {topkCounterCardProps.items.length > 0 ? (
        <ul className="mt-3 space-y-2">
          {topkCounterCardProps.items.map(([label, count]) => (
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
type SummaryDetails = {
    title:string
    value:number | undefined
}

function formatCount(value: unknown) {
  return typeof value === 'number' ? value.toLocaleString() : '0';
}

export function SummaryCard(summaryDetails: SummaryDetails){
    return (
        <div className="rounded-lg border border-zinc-200 p-4">
              <p className="text-xs font-medium uppercase tracking-[0.12em] text-zinc-500">
                {summaryDetails.title}
              </p>
              <p className="mt-2 text-2xl font-semibold text-zinc-950">
                {formatCount(summaryDetails.value)}
              </p>
        </div>
    )
} 
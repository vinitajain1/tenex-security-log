type RequestPoint = [string, number];

type RequestLineChartProps = {
  data?: RequestPoint[];
};

const width = 720;
const height = 260;
const padding = {
  top: 24,
  right: 24,
  bottom: 42,
  left: 44,
};

function formatTime(value: string) {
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

function getPointPath(points: RequestPoint[]) {
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  const maxCount = Math.max(1, ...points.map(([, count]) => count));
  const xStep = points.length > 1 ? chartWidth / (points.length - 1) : chartWidth;

  return points
    .map(([, count], index) => {
      const x = padding.left + index * xStep;
      const y = padding.top + chartHeight - (count / maxCount) * chartHeight;
      return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
    })
    .join(' ');
}

function getCirclePoints(points: RequestPoint[]) {
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  const maxCount = Math.max(1, ...points.map(([, count]) => count));
  const xStep = points.length > 1 ? chartWidth / (points.length - 1) : chartWidth;

  return points.map(([timestamp, count], index) => ({
    timestamp,
    count,
    x: padding.left + index * xStep,
    y: padding.top + chartHeight - (count / maxCount) * chartHeight,
  }));
}

export function RequestLineChart({ data = [] }: RequestLineChartProps) {
  const points = data.filter(([, count]) => Number.isFinite(count));
  const maxCount = Math.max(0, ...points.map(([, count]) => count));
  const path = getPointPath(points);
  const circlePoints = getCirclePoints(points);
  const firstLabel = points[0]?.[0];
  const lastLabel = points[points.length - 1]?.[0];

  return (
    <div className="rounded-lg border border-zinc-200 p-4">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="text-sm font-semibold text-zinc-950">Requests per minute</h3>
          <p className="mt-1 text-sm text-zinc-500">
            {points.length > 0
              ? `${points.length.toLocaleString()} active minute${points.length === 1 ? '' : 's'}`
              : 'No request timing data found.'}
          </p>
        </div>
        <span className="w-fit rounded-full border border-zinc-200 px-3 py-1 text-xs font-medium text-zinc-600">
          Peak {maxCount.toLocaleString()}
        </span>
      </div>

      {points.length > 0 ? (
        <div className="mt-4 overflow-hidden">
          <svg
            className="h-auto w-full"
            role="img"
            viewBox={`0 0 ${width} ${height}`}
            aria-label="Line chart showing request count per second"
          >
            <line
              x1={padding.left}
              y1={height - padding.bottom}
              x2={width - padding.right}
              y2={height - padding.bottom}
              stroke="#d4d4d8"
              strokeWidth="1"
            />
            <line
              x1={padding.left}
              y1={padding.top}
              x2={padding.left}
              y2={height - padding.bottom}
              stroke="#d4d4d8"
              strokeWidth="1"
            />
            <text x="8" y={padding.top + 4} className="fill-zinc-500 text-[12px]">
              {maxCount}
            </text>
            <text x="16" y={height - padding.bottom + 4} className="fill-zinc-500 text-[12px]">
              0
            </text>
            <path d={path} fill="none" stroke="#0f766e" strokeLinecap="round" strokeWidth="3" />
            {circlePoints.map(({ timestamp, count, x, y }) => (
              <circle
                cx={x}
                cy={y}
                fill="#ffffff"
                key={`${timestamp}-${count}`}
                r="4"
                stroke="#0f766e"
                strokeWidth="2"
              >
                <title>{`${formatTime(timestamp)}: ${count.toLocaleString()} request${
                  count === 1 ? '' : 's'
                }`}</title>
              </circle>
            ))}
            {firstLabel ? (
              <text
                x={padding.left}
                y={height - 12}
                className="fill-zinc-500 text-[12px]"
                textAnchor="start"
              >
                {formatTime(firstLabel)}
              </text>
            ) : null}
            {lastLabel ? (
              <text
                x={width - padding.right}
                y={height - 12}
                className="fill-zinc-500 text-[12px]"
                textAnchor="end"
              >
                {formatTime(lastLabel)}
              </text>
            ) : null}
          </svg>
        </div>
      ) : (
        <div className="mt-4 rounded-lg border border-dashed border-zinc-300 bg-zinc-50 px-4 py-8 text-center">
          <p className="text-sm text-zinc-500">Upload logs with timestamps to populate the chart.</p>
        </div>
      )}
    </div>
  );
}

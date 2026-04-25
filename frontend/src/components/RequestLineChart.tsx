import Highcharts from 'highcharts';
import { useEffect, useRef } from 'react';

type RequestPoint = [string, number];

type RequestLineChartProps = {
  data?: RequestPoint[];
};

function toChartPoint([timestamp, count]: RequestPoint): [number, number] | null {
  const time = Date.parse(timestamp);

  if (!Number.isFinite(time) || !Number.isFinite(count)) {
    return null;
  }

  return [time, count];
}

export function RequestLineChart({ data = [] }: RequestLineChartProps) {
  const chartContainerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<Highcharts.Chart | null>(null);
  const chartData = data
    .map(toChartPoint)
    .filter((point): point is [number, number] => point !== null)
    .sort(([firstTime], [secondTime]) => firstTime - secondTime);
  const maxCount = Math.max(0, ...chartData.map(([, count]) => count));

  useEffect(() => {
    if (!chartContainerRef.current || chartData.length === 0) {
      chartRef.current?.destroy();
      chartRef.current = null;
      return;
    }

    chartRef.current?.destroy();
    chartRef.current = Highcharts.chart(chartContainerRef.current, {
      accessibility: {
        enabled: false,
      },
      chart: {
        backgroundColor: 'transparent',
        height: 300,
        spacing: [12, 8, 8, 8],
        style: {
          fontFamily:
            'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        },
        type: 'line',
      },
      credits: {
        enabled: false,
      },
      legend: {
        enabled: false,
      },
      plotOptions: {
        series: {
          animation: false,
          marker: {
            enabled: true,
            fillColor: '#ffffff',
            lineColor: '#0f766e',
            lineWidth: 2,
            radius: 4,
          },
        },
      },
      series: [
        {
          color: '#0f766e',
          data: chartData,
          name: 'Requests',
          type: 'line',
        },
      ],
      title: {
        text: undefined,
      },
      tooltip: {
        backgroundColor: '#18181b',
        borderColor: '#18181b',
        borderRadius: 6,
        formatter() {
          const requestLabel = this.y === 1 ? 'request' : 'requests';
          return `<b>${Highcharts.dateFormat('%b %e, %H:%M:%S', this.x)}</b><br/>${this.y} ${requestLabel}`;
        },
        style: {
          color: '#ffffff',
          fontSize: '12px',
        },
      },
      xAxis: {
        dateTimeLabelFormats: {
          second: '%H:%M:%S',
          minute: '%H:%M',
          hour: '%H:%M',
        },
        labels: {
          style: {
            color: '#71717a',
            fontSize: '12px',
          },
        },
        lineColor: '#d4d4d8',
        tickColor: '#d4d4d8',
        title: {
          text: undefined,
        },
        type: 'datetime',
      },
      yAxis: {
        allowDecimals: false,
        gridLineColor: '#e4e4e7',
        labels: {
          style: {
            color: '#71717a',
            fontSize: '12px',
          },
        },
        min: 0,
        title: {
          text: undefined,
        },
      },
    });

    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
  }, [chartData]);

  return (
    <div className="rounded-lg border border-zinc-200 p-4">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="text-sm font-semibold text-zinc-950">Requests per minute</h3>
          <p className="mt-1 text-sm text-zinc-500">
            {chartData.length > 0
              ? `${chartData.length.toLocaleString()} active minute${
                  chartData.length === 1 ? '' : 's'
                }`
              : 'No request timing data found.'}
          </p>
        </div>
        <span className="w-fit rounded-full border border-zinc-200 px-3 py-1 text-xs font-medium text-zinc-600">
          Peak {maxCount.toLocaleString()}
        </span>
      </div>

      {chartData.length > 0 ? (
        <div className="mt-4 min-h-[300px]" ref={chartContainerRef} />
      ) : (
        <div className="mt-4 rounded-lg border border-dashed border-zinc-300 bg-zinc-50 px-4 py-8 text-center">
          <p className="text-sm text-zinc-500">Upload logs with timestamps to populate the chart.</p>
        </div>
      )}
    </div>
  );
}

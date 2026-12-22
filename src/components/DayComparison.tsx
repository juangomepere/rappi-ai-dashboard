'use client';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import type { DataPoint } from '@/lib/types';

function formatY(v: number): string {
  if (v >= 1_000_000) return (v / 1_000_000).toFixed(1) + 'M';
  if (v >= 1_000) return (v / 1_000).toFixed(0) + 'K';
  return String(v);
}

interface DayTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number; name: string; color: string }>;
  label?: number;
}

function DayTooltip({ active, payload, label }: DayTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border-active bg-surface px-3 py-2 shadow-xl min-w-[140px]">
      <p className="mb-2 text-xs text-text-dim">{`${String(label ?? 0).padStart(2, '0')}:00 COT`}</p>
      {payload.map(p => {
        const v = p.value;
        return (
          <div key={p.name} className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              <div className="h-2 w-2 rounded-full" style={{ background: p.color }} />
              <span className="text-[10px] text-text-dim">
                {format(new Date(`${p.name}T12:00:00Z`), 'dd MMM', { locale: es })}
              </span>
            </div>
            <span className="font-mono text-xs text-text">
              {v >= 1_000_000 ? (v / 1_000_000).toFixed(2) + 'M' : v.toLocaleString('es-CO')}
            </span>
          </div>
        );
      })}
    </div>
  );
}

// Tailwind-safe color palette for lines
const DAY_COLORS = [
  '#FF441F',
  '#60a5fa',
  '#34d399',
  '#a78bfa',
  '#fbbf24',
  '#f472b6',
  '#94a3b8',
  '#fb923c',
  '#4ade80',
  '#38bdf8',
  '#e879f9',
];

interface DayComparisonProps {
  timeSeries: DataPoint[];
  dailyStats: Record<string, { avg: number; min: number; max: number; count: number }>;
}

export default function DayComparison({ timeSeries, dailyStats }: DayComparisonProps) {
  // Limit to 7 most recent days to keep the chart readable
  const days = Object.keys(dailyStats).sort().slice(-7);

  if (days.length < 2) {
    return (
      <div className="rounded-xl border border-border bg-surface p-4 flex items-center justify-center h-48">
        <p className="text-sm text-text-dim">Selecciona un rango mas amplio para comparar dias</p>
      </div>
    );
  }

  // Build per-day hourly averages (normalized to hours 0-23)
  const byDay: Record<string, Record<number, number[]>> = {};
  for (const day of days) {
    byDay[day] = {};
    for (let h = 0; h < 24; h++) byDay[day][h] = [];
  }

  for (const { ts, v } of timeSeries) {
    const localTs = ts - 5 * 60 * 60 * 1000; // GMT-0500
    const dateStr = new Date(localTs).toISOString().split('T')[0];
    const hour = new Date(localTs).getUTCHours();
    if (byDay[dateStr] && hour >= 0 && hour < 24) {
      byDay[dateStr][hour].push(v);
    }
  }

  // Build chart data: 24 hour points, each day is a series
  const chartData = Array.from({ length: 24 }, (_, h) => {
    const point: Record<string, number | string> = { hour: h };
    for (const day of days) {
      const vals = byDay[day][h];
      if (vals.length) {
        point[day] = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
      }
    }
    return point;
  });

  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <div className="mb-4">
        <h2 className="text-sm font-semibold text-text">Comparacion Dia a Dia</h2>
        <p className="mt-0.5 text-xs text-text-dim">Promedio por hora para cada dia analizado</p>
      </div>

      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
          <XAxis
            dataKey="hour"
            tickFormatter={h => String(h).padStart(2, '0') + 'h'}
            tick={{ fill: '#71717a', fontSize: 10, fontFamily: 'var(--font-geist-mono)' }}
            axisLine={false}
            tickLine={false}
            interval={3}
          />
          <YAxis
            tickFormatter={formatY}
            tick={{ fill: '#71717a', fontSize: 10, fontFamily: 'var(--font-geist-mono)' }}
            axisLine={false}
            tickLine={false}
            width={44}
          />
          <Tooltip content={<DayTooltip />} />
          <Legend
            formatter={day => format(new Date(`${day}T12:00:00Z`), 'EEE dd', { locale: es })}
            iconType="line"
            iconSize={12}
            wrapperStyle={{ fontSize: 11, paddingTop: 8, color: '#71717a' }}
          />
          {days.slice(0, DAY_COLORS.length).map((day, i) => (
            <Line
              key={day}
              type="monotone"
              dataKey={day}
              stroke={DAY_COLORS[i]}
              strokeWidth={1.5}
              dot={false}
              activeDot={{ r: 3 }}
              connectNulls
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

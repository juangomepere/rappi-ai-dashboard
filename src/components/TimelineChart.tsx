'use client';

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Brush,
  ReferenceLine,
} from 'recharts';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import type { DataPoint, AnomalyPoint } from '@/lib/types';

function formatY(v: number): string {
  if (v >= 1_000_000) return (v / 1_000_000).toFixed(1) + 'M';
  if (v >= 1_000) return (v / 1_000).toFixed(0) + 'K';
  return String(v);
}

function formatX(ts: number, range: number): string {
  const d = new Date(ts);
  if (range > 3 * 24 * 60 * 60 * 1000) {
    return format(d, 'dd MMM', { locale: es });
  }
  return format(d, 'HH:mm', { locale: es });
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number; dataKey: string }>;
  label?: number;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length || !label) return null;
  const val = payload[0].value;
  const formatted = val >= 1_000_000
    ? (val / 1_000_000).toFixed(3) + 'M'
    : val.toLocaleString('es-CO');

  return (
    <div className="rounded-lg border border-border-active bg-surface px-3 py-2 shadow-xl">
      <p className="mb-1 text-xs text-text-dim">
        {format(new Date(label), "dd MMM yyyy, HH:mm 'COT'", { locale: es })}
      </p>
      <p className="font-mono text-sm font-semibold text-rappi">{formatted}</p>
      <p className="text-[10px] text-text-dim">tiendas visibles</p>
    </div>
  );
}

interface TimelineChartProps {
  data: DataPoint[];
  anomalies: AnomalyPoint[];
}

export default function TimelineChart({ data, anomalies }: TimelineChartProps) {
  const range = data.length > 1 ? data[data.length - 1].ts - data[0].ts : 0;

  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-text">Serie de Tiempo</h2>
          <p className="mt-0.5 text-xs text-text-dim">
            {data.length.toLocaleString()} puntos - synthetic_monitoring_visible_stores
          </p>
        </div>
        {anomalies.length > 0 && (
          <div className="flex items-center gap-1.5 rounded-md bg-amber-400/10 px-2.5 py-1">
            <div className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            <span className="text-xs font-medium text-amber-400">
              {anomalies.length} anomalia{anomalies.length > 1 ? 's' : ''}
            </span>
          </div>
        )}
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="rappiGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#FF441F" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#FF441F" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
          <XAxis
            dataKey="ts"
            type="number"
            domain={['dataMin', 'dataMax']}
            scale="time"
            tickFormatter={ts => formatX(ts, range)}
            tick={{ fill: '#71717a', fontSize: 11, fontFamily: 'var(--font-geist-mono)' }}
            axisLine={false}
            tickLine={false}
            minTickGap={60}
          />
          <YAxis
            tickFormatter={formatY}
            tick={{ fill: '#71717a', fontSize: 11, fontFamily: 'var(--font-geist-mono)' }}
            axisLine={false}
            tickLine={false}
            width={48}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="v"
            stroke="#FF441F"
            strokeWidth={1.5}
            fill="url(#rappiGradient)"
            dot={false}
            activeDot={{ r: 4, fill: '#FF441F', stroke: '#FF441F', strokeWidth: 2 }}
            isAnimationActive={data.length < 2000}
          />
          {anomalies.map(a => (
            <ReferenceLine
              key={a.ts}
              x={a.ts}
              stroke="rgba(251, 191, 36, 0.4)"
              strokeDasharray="4 4"
              strokeWidth={1}
            />
          ))}
          {data.length > 50 && (
            <Brush
              dataKey="ts"
              height={20}
              stroke="rgba(255,255,255,0.1)"
              fill="rgba(255,255,255,0.03)"
              travellerWidth={6}
              tickFormatter={ts => formatX(ts, range)}
            />
          )}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

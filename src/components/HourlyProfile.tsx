'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';

function formatY(v: number): string {
  if (v >= 1_000_000) return (v / 1_000_000).toFixed(1) + 'M';
  if (v >= 1_000) return (v / 1_000).toFixed(0) + 'K';
  return String(v);
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: number;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const v = payload[0].value;
  const hour = Number(label);
  const timeLabel = `${String(hour).padStart(2, '0')}:00 - ${String(hour + 1).padStart(2, '0')}:00`;
  return (
    <div className="rounded-lg border border-border-active bg-surface px-3 py-2 shadow-xl">
      <p className="text-xs text-text-dim">{timeLabel} COT</p>
      <p className="font-mono text-sm font-semibold text-rappi">
        {v >= 1_000_000 ? (v / 1_000_000).toFixed(3) + 'M' : v.toLocaleString('es-CO')}
      </p>
    </div>
  );
}

interface HourlyProfileProps {
  profile: number[];
}

export default function HourlyProfile({ profile }: HourlyProfileProps) {
  const max = Math.max(...profile);
  const data = profile.map((v, h) => ({ hour: h, v }));

  // Peak hour (highest avg)
  const peakHour = profile.indexOf(max);

  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <div className="mb-4">
        <h2 className="text-sm font-semibold text-text">Perfil por Hora</h2>
        <p className="mt-0.5 text-xs text-text-dim">
          Promedio por hora del dia (COT) - pico a las{' '}
          <span className="text-rappi font-mono">{String(peakHour).padStart(2, '0')}:00</span>
        </p>
      </div>

      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 0 }} barSize={10}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
          <XAxis
            dataKey="hour"
            tickFormatter={h => String(h).padStart(2, '0')}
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
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
          <Bar dataKey="v" radius={[2, 2, 0, 0]}>
            {data.map(entry => (
              <Cell
                key={entry.hour}
                fill={entry.v === max ? '#FF441F' : 'rgba(255, 68, 31, 0.3)'}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

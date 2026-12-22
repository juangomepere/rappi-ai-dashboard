'use client';

import { useMemo } from 'react';
import { motion } from 'motion/react';
import { Lightbulb, Clock, CalendarCheck, TrendUp } from '@phosphor-icons/react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import type { ProcessedData } from '@/lib/types';

interface Insight {
  iconKey: 'clock' | 'calendar' | 'trend';
  label: string;
  text: string;
  accent: string;
  bg: string;
}

function fmt(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(2) + 'M';
  if (n >= 1_000) return Math.round(n / 1_000) + 'K';
  return n.toLocaleString('es-CO');
}

function InsightIcon({ iconKey, className }: { iconKey: Insight['iconKey']; className: string }) {
  const props = { size: 12, weight: 'bold' as const, className };
  if (iconKey === 'clock') return <Clock {...props} />;
  if (iconKey === 'calendar') return <CalendarCheck {...props} />;
  return <TrendUp {...props} />;
}

interface InsightsPanelProps {
  data: ProcessedData;
}

export default function InsightsPanel({ data }: InsightsPanelProps) {
  const insights = useMemo<Insight[]>(() => {
    const list: Insight[] = [];

    // Peak hour
    const peakHour = data.hourlyProfile.indexOf(Math.max(...data.hourlyProfile));
    list.push({
      iconKey: 'clock',
      label: 'Hora pico',
      text: `Las tiendas alcanzan maxima visibilidad a las ${String(peakHour).padStart(2, '0')}:00 COT con un promedio de ${fmt(data.hourlyProfile[peakHour])}.`,
      accent: 'text-rappi',
      bg: 'bg-rappi-dim',
    });

    // Best day
    const days = Object.entries(data.dailyStats).sort((a, b) => b[1].avg - a[1].avg);
    if (days.length) {
      const [bestDay, bestStats] = days[0];
      list.push({
        iconKey: 'calendar',
        label: 'Mejor dia',
        text: `${format(new Date(`${bestDay}T12:00:00Z`), "EEEE dd 'de' MMMM", { locale: es })} fue el dia con mayor disponibilidad promedio: ${fmt(bestStats.avg)}.`,
        accent: 'text-emerald-400',
        bg: 'bg-emerald-400/10',
      });
    }

    // Data range
    const daysCount = Object.keys(data.dailyStats).length;
    list.push({
      iconKey: 'trend',
      label: 'Cobertura',
      text: `Dataset de ${daysCount} dias con ${fmt(data.stats.count)} puntos de datos al nivel de 1 minuto. Rango total: ${fmt(data.stats.min)} a ${fmt(data.stats.max)}.`,
      accent: 'text-sky-400',
      bg: 'bg-sky-400/10',
    });

    return list;
  }, [data]);

  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <div className="mb-3 flex items-center gap-2">
        <div className="rounded-md bg-rappi-dim p-1.5">
          <Lightbulb size={13} weight="fill" className="text-rappi" />
        </div>
        <h2 className="text-sm font-semibold text-text">Insights Automaticos</h2>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {insights.map((ins, i) => (
          <motion.div
            key={ins.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: i * 0.08 }}
            className="rounded-lg border border-border p-3"
          >
            <div className="mb-2 flex items-center gap-2">
              <div className={`rounded p-1 ${ins.bg}`}>
                <InsightIcon iconKey={ins.iconKey} className={ins.accent} />
              </div>
              <span className={`text-[11px] font-semibold ${ins.accent}`}>{ins.label}</span>
            </div>
            <p className="text-xs leading-relaxed text-text-dim">{ins.text}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

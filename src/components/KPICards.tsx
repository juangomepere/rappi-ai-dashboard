'use client';

import { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { TrendUp, TrendDown, ChartLine, Database } from '@phosphor-icons/react';
import type { ProcessedData } from '@/lib/types';

function formatNumber(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
  if (n >= 1_000) return (n / 1_000).toFixed(0) + 'K';
  return n.toLocaleString('es-CO');
}

function AnimatedNumber({ value, duration = 1200 }: { value: number; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const startRef = useRef<number | null>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const startValue = 0;
    const endValue = value;

    function tick(now: number) {
      if (!startRef.current) startRef.current = now;
      const elapsed = now - startRef.current;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(startValue + (endValue - startValue) * eased);
      if (el) el.textContent = formatNumber(current);
      if (progress < 1) rafRef.current = requestAnimationFrame(tick);
    }

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafRef.current);
      startRef.current = null;
    };
  }, [value, duration]);

  return <span ref={ref}>0</span>;
}

interface KPICardsProps {
  data: ProcessedData;
}

export default function KPICards({ data }: KPICardsProps) {
  const cards = [
    {
      label: 'Promedio Global',
      value: data.stats.avg,
      icon: ChartLine,
      color: 'text-rappi',
      bg: 'bg-rappi-dim',
      trend: null,
    },
    {
      label: 'Pico Maximo',
      value: data.stats.max,
      icon: TrendUp,
      color: 'text-emerald-400',
      bg: 'bg-emerald-400/10',
      trend: 'up',
    },
    {
      label: 'Minimo Registrado',
      value: data.stats.min,
      icon: TrendDown,
      color: 'text-amber-400',
      bg: 'bg-amber-400/10',
      trend: 'down',
    },
    {
      label: 'Puntos Analizados',
      value: data.stats.count,
      icon: Database,
      color: 'text-sky-400',
      bg: 'bg-sky-400/10',
      trend: null,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map((card, i) => (
        <motion.div
          key={card.label}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-xl border border-border bg-surface p-4 hover:border-border-active transition-colors"
        >
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-medium text-text-dim">{card.label}</span>
            <div className={`rounded-md p-1.5 ${card.bg}`}>
              <card.icon size={14} weight="bold" className={card.color} />
            </div>
          </div>
          <div className={`font-mono text-2xl font-semibold tracking-tight ${card.color}`}>
            <AnimatedNumber value={card.value} />
          </div>
        </motion.div>
      ))}
    </div>
  );
}

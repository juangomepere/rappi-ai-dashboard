'use client';

import { motion, AnimatePresence } from 'motion/react';
import { Warning, ArrowDown } from '@phosphor-icons/react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import type { AnomalyPoint } from '@/lib/types';

interface AnomalyPanelProps {
  anomalies: AnomalyPoint[];
}

export default function AnomalyPanel({ anomalies }: AnomalyPanelProps) {
  if (anomalies.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-surface p-4">
        <h2 className="mb-3 text-sm font-semibold text-text">Deteccion de Anomalias</h2>
        <div className="flex items-center gap-2 text-xs text-text-dim">
          <div className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          <span>Sin anomalias detectadas en el rango seleccionado</span>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <div className="mb-3 flex items-center gap-2">
        <h2 className="text-sm font-semibold text-text">Deteccion de Anomalias</h2>
        <span className="rounded-full bg-amber-400/15 px-2 py-0.5 text-[10px] font-medium text-amber-400">
          {anomalies.length} evento{anomalies.length > 1 ? 's' : ''}
        </span>
      </div>

      <div className="space-y-2">
        <AnimatePresence>
          {anomalies.map((a, i) => (
            <motion.div
              key={a.ts}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: i * 0.05 }}
              className="flex items-start gap-3 rounded-lg border border-amber-400/15 bg-amber-400/5 p-3"
            >
              <Warning size={14} weight="fill" className="mt-0.5 shrink-0 text-amber-400" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-text">Caida en disponibilidad</span>
                  <div className="flex items-center gap-1 text-[10px] text-amber-400">
                    <ArrowDown size={10} weight="bold" />
                    <span>{a.deviation.toFixed(1)}σ</span>
                  </div>
                </div>
                <p className="mt-0.5 font-mono text-[10px] text-text-dim">
                  {format(new Date(a.ts), "dd MMM yyyy 'a las' HH:mm 'COT'", { locale: es })}
                  {', valor: '}
                  {a.v >= 1_000_000
                    ? (a.v / 1_000_000).toFixed(3) + 'M'
                    : a.v.toLocaleString('es-CO')}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

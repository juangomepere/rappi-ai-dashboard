'use client';

import { Funnel } from '@phosphor-icons/react';
import type { FilterState } from '@/lib/types';

interface FilterBarProps {
  filter: FilterState;
  onChange: (f: FilterState) => void;
  dateRange: [number, number];
  activeDays: string[];
}

const RESOLUTIONS: Array<{ value: FilterState['resolution']; label: string }> = [
  { value: '1m', label: '1 min' },
  { value: '5m', label: '5 min' },
  { value: '1h', label: '1 hora' },
];

export default function FilterBar({ filter, onChange, dateRange, activeDays }: FilterBarProps) {
  function handleDateFilter(day: string | null) {
    if (!day) {
      onChange({ ...filter, dateRange: [null, null] });
    } else {
      const start = new Date(`${day}T00:00:00-05:00`);
      const end = new Date(`${day}T23:59:59-05:00`);
      onChange({ ...filter, dateRange: [start, end] });
    }
  }

  const activeDayFilter =
    filter.dateRange[0]
      ? filter.dateRange[0].toISOString().split('T')[0]
      : null;

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3">
      <div className="flex items-center gap-2 text-xs text-text-dim">
        <Funnel size={13} weight="bold" />
        <span>Filtros</span>
      </div>

      <div className="h-4 w-px bg-border" />

      {/* Day filters */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          onClick={() => handleDateFilter(null)}
          className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
            !activeDayFilter
              ? 'bg-rappi text-white'
              : 'text-text-dim hover:bg-surface-hover hover:text-text'
          }`}
        >
          Todos
        </button>
        {activeDays.map(day => {
          const label = new Date(`${day}T12:00:00Z`).toLocaleDateString('es-CO', {
            month: 'short',
            day: 'numeric',
          });
          return (
            <button
              key={day}
              onClick={() => handleDateFilter(day)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                activeDayFilter === day
                  ? 'bg-rappi text-white'
                  : 'text-text-dim hover:bg-surface-hover hover:text-text'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div className="ml-auto flex items-center gap-1.5">
        <span className="text-xs text-text-dim">Resolucion:</span>
        {RESOLUTIONS.map(r => (
          <button
            key={r.value}
            onClick={() => onChange({ ...filter, resolution: r.value })}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              filter.resolution === r.value
                ? 'bg-surface-hover border border-border-active text-text'
                : 'text-text-dim hover:text-text'
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>
    </div>
  );
}

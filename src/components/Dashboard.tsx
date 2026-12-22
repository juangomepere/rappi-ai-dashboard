'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChatCircleDots, X } from '@phosphor-icons/react';
import { useAvailabilityData } from '@/hooks/useAvailabilityData';
import type { FilterState } from '@/lib/types';

import Header from './Header';
import KPICards from './KPICards';
import FilterBar from './FilterBar';
import TimelineChart from './TimelineChart';
import HourlyProfile from './HourlyProfile';
import DayComparison from './DayComparison';
import AnomalyPanel from './AnomalyPanel';
import InsightsPanel from './InsightsPanel';
import ChatWidget from './ChatWidget';
import LoadingSkeleton from './LoadingSkeleton';

const DEFAULT_FILTER: FilterState = {
  dateRange: [null, null],
  resolution: '1m',
};

export default function Dashboard() {
  const [filter, setFilter] = useState<FilterState>(DEFAULT_FILTER);
  const [chatOpen, setChatOpen] = useState(false);

  const { data, loading, error } = useAvailabilityData(filter);

  const activeDays = data ? Object.keys(data.dailyStats).sort() : [];

  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <Header />

      <main className="mx-auto w-full max-w-screen-2xl flex-1 px-4 py-6 sm:px-6">
        {loading && <LoadingSkeleton />}

        {error && (
          <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-6 text-center">
            <p className="text-sm text-red-400">{error}</p>
          </div>
        )}

        {data && !loading && (
          <div className="space-y-4">
            {/* KPI row */}
            <KPICards data={data} />

            {/* Filter bar */}
            <FilterBar
              filter={filter}
              onChange={setFilter}
              dateRange={[data.dateRange.start, data.dateRange.end]}
              activeDays={activeDays}
            />

            {/* Main timeline chart */}
            <TimelineChart data={data.timeSeries} anomalies={data.anomalies} />

            {/* Bottom row: hourly profile + day comparison */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <HourlyProfile profile={data.hourlyProfile} />
              <DayComparison
                timeSeries={data.timeSeries}
                dailyStats={data.dailyStats}
              />
            </div>

            {/* Insights */}
            <InsightsPanel data={data} />

            {/* Anomaly panel */}
            {data.anomalies.length > 0 && (
              <AnomalyPanel anomalies={data.anomalies} />
            )}

            {/* Footer */}
            <div className="border-t border-border pt-4 pb-2 text-center">
              <p className="text-xs text-text-dim">
                Rappi AI-Powered Dashboard &middot; {activeDays.length} dias &middot;{' '}
                {data.stats.count.toLocaleString('es-CO')} puntos de datos &middot; Hecho con{' '}
                <span className="text-rappi">Next.js</span> + Recharts
              </p>
            </div>
          </div>
        )}
      </main>

      <ChatWidget open={chatOpen} />

      {/* Floating chat button */}
      <AnimatePresence>
        {!chatOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            onClick={() => setChatOpen(true)}
            className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-rappi shadow-lg shadow-rappi/30 hover:scale-105 active:scale-95 transition-transform"
          >
            <ChatCircleDots size={26} weight="fill" className="text-white" />
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-400 text-[8px] font-bold text-black">AI</span>
          </motion.button>
        )}
      </AnimatePresence>

      {chatOpen && (
        <button
          onClick={() => setChatOpen(false)}
          className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-surface border border-border shadow-lg hover:scale-105 active:scale-95 transition-transform"
        >
          <X size={20} weight="bold" className="text-text-dim" />
        </button>
      )}
    </div>
  );
}

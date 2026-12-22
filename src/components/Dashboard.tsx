'use client';

import { useState } from 'react';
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
    <div
      className={`flex min-h-screen flex-col bg-bg transition-all duration-300 ${
        chatOpen ? 'pr-80' : 'pr-0'
      }`}
    >
      <Header onChatToggle={() => setChatOpen(v => !v)} chatOpen={chatOpen} />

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
    </div>
  );
}

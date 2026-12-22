'use client';

export default function LoadingSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      {/* KPI row */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="h-24 rounded-xl bg-surface border border-border" />
        ))}
      </div>
      {/* Filter bar */}
      <div className="h-12 rounded-xl bg-surface border border-border" />
      {/* Main chart */}
      <div className="h-72 rounded-xl bg-surface border border-border" />
      {/* Bottom row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="h-56 rounded-xl bg-surface border border-border" />
        <div className="h-56 rounded-xl bg-surface border border-border" />
      </div>
    </div>
  );
}

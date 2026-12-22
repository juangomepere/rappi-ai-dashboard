'use client';

import { useState, useEffect, useMemo } from 'react';
import type { ProcessedData, DataPoint, AnomalyPoint, FilterState } from '@/lib/types';

function detectAnomalies(series: DataPoint[]): AnomalyPoint[] {
  if (series.length < 10) return [];

  const values = series.map(p => p.v);
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance = values.reduce((s, v) => s + (v - mean) ** 2, 0) / values.length;
  const std = Math.sqrt(variance);

  const anomalies: AnomalyPoint[] = [];
  for (let i = 1; i < series.length; i++) {
    const delta = series[i].v - series[i - 1].v;
    const zScore = (series[i].v - mean) / std;

    if (zScore < -2 && Math.abs(delta) > std * 0.5) {
      anomalies.push({
        ts: series[i].ts,
        v: series[i].v,
        type: 'drop',
        deviation: Math.abs(zScore),
      });
    }
  }

  // Deduplicate: keep at most one anomaly per 30-minute window
  const deduped: AnomalyPoint[] = [];
  let lastTs = 0;
  for (const a of anomalies) {
    if (a.ts - lastTs > 30 * 60 * 1000) {
      deduped.push(a);
      lastTs = a.ts;
    }
  }

  return deduped.slice(0, 10);
}

function resample(series: DataPoint[], resolution: FilterState['resolution']): DataPoint[] {
  if (resolution === '1m') return series;

  const bucketMs = resolution === '5m' ? 5 * 60 * 1000 : 60 * 60 * 1000;
  const buckets = new Map<number, number[]>();

  for (const p of series) {
    const bucket = Math.floor(p.ts / bucketMs) * bucketMs;
    if (!buckets.has(bucket)) buckets.set(bucket, []);
    buckets.get(bucket)!.push(p.v);
  }

  return [...buckets.entries()]
    .map(([ts, vals]) => ({
      ts,
      v: Math.round(vals.reduce((a, b) => a + b, 0) / vals.length),
    }))
    .sort((a, b) => a.ts - b.ts);
}

export function useAvailabilityData(filter?: Partial<FilterState>) {
  const [rawData, setRawData] = useState<ProcessedData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/data/processed.json')
      .then(r => r.json())
      .then((data: ProcessedData) => {
        setRawData(data);
        setLoading(false);
      })
      .catch(() => {
        setError('No se pudo cargar los datos de disponibilidad');
        setLoading(false);
      });
  }, []);

  const processed = useMemo(() => {
    if (!rawData) return null;

    let series = rawData.timeSeries;

    // Date range filter
    if (filter?.dateRange?.[0]) {
      const start = filter.dateRange[0].getTime();
      series = series.filter(p => p.ts >= start);
    }
    if (filter?.dateRange?.[1]) {
      const end = filter.dateRange[1].getTime();
      series = series.filter(p => p.ts <= end);
    }

    // Resolution resampling
    const sampled = resample(series, filter?.resolution ?? '1m');
    const anomalies = detectAnomalies(sampled);

    return {
      ...rawData,
      timeSeries: sampled,
      anomalies,
    };
  }, [rawData, filter?.dateRange, filter?.resolution]);

  return { data: processed, loading, error };
}

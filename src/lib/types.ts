export interface DataPoint {
  ts: number;  // milliseconds epoch
  v: number;   // synthetic_monitoring_visible_stores
}

export interface DailyStats {
  avg: number;
  min: number;
  max: number;
  count: number;
}

export interface ProcessedData {
  timeSeries: DataPoint[];
  dailyStats: Record<string, DailyStats>;
  hourlyProfile: number[]; // 24 values, indexed by UTC hour
  stats: {
    min: number;
    max: number;
    avg: number;
    count: number;
  };
  dateRange: {
    start: number;
    end: number;
  };
}

export interface AnomalyPoint {
  ts: number;
  v: number;
  type: 'drop' | 'spike' | 'slow';
  deviation: number; // how many std devs from mean
}

export type Resolution = '1m' | '5m' | '1h';

export interface FilterState {
  dateRange: [Date | null, Date | null];
  resolution: Resolution;
}

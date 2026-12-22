import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const AVAILABILITY_DIR = join(__dirname, '..', '..', 'availability');
const OUTPUT_PATH = join(__dirname, '..', 'src', 'data', 'processed.json');

function parseTimestamp(raw) {
  if (!raw || !raw.trim()) return null;
  // "Sun Feb 01 2026 06:59:40 GMT-0500 (hora estándar de Colombia)"
  const clean = raw.split(' (')[0].trim();
  const d = new Date(clean);
  return isNaN(d.getTime()) ? null : d.getTime();
}

function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  for (const ch of line) {
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

console.log(`Reading CSVs from: ${AVAILABILITY_DIR}`);

let files;
try {
  files = readdirSync(AVAILABILITY_DIR)
    .filter(f => f.toLowerCase().endsWith('.csv'))
    .map(f => join(AVAILABILITY_DIR, f));
} catch (e) {
  console.error(`Could not read directory: ${AVAILABILITY_DIR}`);
  console.error(e.message);
  process.exit(1);
}

console.log(`Found ${files.length} CSV files`);

// Map: ts (epoch ms) -> array of values (from multiple overlapping files)
const allPoints = new Map();
let filesProcessed = 0;
let skipped = 0;

for (const file of files) {
  try {
    const content = readFileSync(file, 'utf8');
    const lines = content.split('\n').filter(l => l.trim());
    if (lines.length < 2) { skipped++; continue; }

    const headers = parseCSVLine(lines[0]);
    const values = parseCSVLine(lines[1]);

    // Columns 0-3 are metadata, columns 4+ are timestamps
    for (let i = 4; i < headers.length; i++) {
      const ts = parseTimestamp(headers[i]);
      const v = parseFloat(values[i]);
      if (!ts || isNaN(v) || v < 0) continue;

      if (!allPoints.has(ts)) allPoints.set(ts, []);
      allPoints.get(ts).push(v);
    }
    filesProcessed++;
  } catch (e) {
    skipped++;
  }
}

console.log(`Processed: ${filesProcessed}, Skipped: ${skipped}`);
console.log(`Raw data points: ${allPoints.size}`);

// Average duplicate timestamps (from overlapping files), sort by time
const rawSorted = [...allPoints.entries()]
  .map(([ts, vals]) => ({
    ts,
    v: Math.round(vals.reduce((a, b) => a + b, 0) / vals.length),
  }))
  .sort((a, b) => a.ts - b.ts);

// 1-minute aggregation: floor timestamp to minute boundary, average values
const minuteBuckets = new Map();
for (const { ts, v } of rawSorted) {
  const minuteTs = Math.floor(ts / 60000) * 60000;
  if (!minuteBuckets.has(minuteTs)) minuteBuckets.set(minuteTs, []);
  minuteBuckets.get(minuteTs).push(v);
}

const timeSeries = [...minuteBuckets.entries()]
  .map(([ts, vals]) => ({
    ts,
    v: Math.round(vals.reduce((a, b) => a + b, 0) / vals.length),
  }))
  .sort((a, b) => a.ts - b.ts);

console.log(`1-min aggregated points: ${timeSeries.length}`);

// Daily stats (key = ISO date string "2026-02-01")
const dailyStats = {};
for (const { ts, v } of timeSeries) {
  // Adjust for GMT-0500 (Colombia) to get the local date
  const localTs = ts - 5 * 60 * 60 * 1000;
  const date = new Date(localTs).toISOString().split('T')[0];
  if (!dailyStats[date]) dailyStats[date] = { sum: 0, min: Infinity, max: -Infinity, count: 0 };
  dailyStats[date].sum += v;
  dailyStats[date].min = Math.min(dailyStats[date].min, v);
  dailyStats[date].max = Math.max(dailyStats[date].max, v);
  dailyStats[date].count++;
}
for (const key of Object.keys(dailyStats)) {
  const d = dailyStats[key];
  d.avg = Math.round(d.sum / d.count);
  delete d.sum;
}

// Hourly profile (Colombia local time, GMT-0500)
const hourlyBuckets = Array.from({ length: 24 }, () => []);
for (const { ts, v } of timeSeries) {
  const localTs = ts - 5 * 60 * 60 * 1000;
  const hour = new Date(localTs).getUTCHours();
  if (hour >= 0 && hour < 24) hourlyBuckets[hour].push(v);
}
const hourlyProfile = hourlyBuckets.map(vals =>
  vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0
);

// Global stats
const values = timeSeries.map(p => p.v);
const stats = {
  min: Math.min(...values),
  max: Math.max(...values),
  avg: Math.round(values.reduce((a, b) => a + b, 0) / values.length),
  count: values.length,
};

const output = {
  timeSeries,
  dailyStats,
  hourlyProfile,
  stats,
  dateRange: {
    start: timeSeries[0]?.ts ?? 0,
    end: timeSeries[timeSeries.length - 1]?.ts ?? 0,
  },
};

// Ensure output directory exists
try {
  mkdirSync(join(__dirname, '..', 'src', 'data'), { recursive: true });
} catch {}

writeFileSync(OUTPUT_PATH, JSON.stringify(output));
console.log(`\nOutput written to: ${OUTPUT_PATH}`);
console.log(`Stats: min=${stats.min.toLocaleString()}, max=${stats.max.toLocaleString()}, avg=${stats.avg.toLocaleString()}, points=${stats.count}`);
console.log(`Date range: ${new Date(output.dateRange.start).toISOString()} → ${new Date(output.dateRange.end).toISOString()}`);

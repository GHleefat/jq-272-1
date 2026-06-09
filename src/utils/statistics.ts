import type {
  HistoryRecord,
  DailyStats,
  DomainStats,
  OverviewStats,
} from "../types";
import { formatDateKey, formatDateLabel, getDateRange } from "./formatters";
import { PIE_COLORS } from "./constants";

export function groupByDate(records: HistoryRecord[]): DailyStats[] {
  const map = new Map<string, number>();
  records.forEach((r) => {
    map.set(r.dateKey, (map.get(r.dateKey) || 0) + 1);
  });

  const dates = Array.from(map.keys()).sort();
  if (dates.length === 0) return [];

  const firstDate = new Date(dates[0]);
  const lastDate = new Date(dates[dates.length - 1]);

  const result: DailyStats[] = [];
  const d = new Date(firstDate);
  while (d <= lastDate) {
    const key = formatDateKey(d);
    result.push({
      date: key,
      dateLabel: formatDateLabel(key),
      count: map.get(key) || 0,
    });
    d.setDate(d.getDate() + 1);
  }

  return result;
}

export function getTopDomains(
  records: HistoryRecord[],
  topN: number = 10,
): DomainStats[] {
  const map = new Map<string, number>();
  records.forEach((r) => {
    map.set(r.domain, (map.get(r.domain) || 0) + 1);
  });

  const total = records.length;
  const sorted = Array.from(map.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, topN);

  return sorted.map(([domain, count], i) => ({
    domain,
    count,
    percentage: total > 0 ? Math.round((count / total) * 100) : 0,
    color: PIE_COLORS[i % PIE_COLORS.length],
  }));
}

export function getOverviewStats(records: HistoryRecord[]): OverviewStats {
  if (records.length === 0) {
    return {
      totalRecords: 0,
      totalDomains: 0,
      peakDate: "-",
      peakCount: 0,
      dateRange: "-",
    };
  }

  const daily = groupByDate(records);
  const peak = daily.reduce(
    (max, cur) => (cur.count > max.count ? cur : max),
    daily[0],
  );
  const domains = new Set(records.map((r) => r.domain));
  const sortedDates = daily.map((d) => d.date).sort();

  return {
    totalRecords: records.length,
    totalDomains: domains.size,
    peakDate: peak.date,
    peakCount: peak.count,
    dateRange: getDateRange(
      sortedDates[0],
      sortedDates[sortedDates.length - 1],
    ),
  };
}

export function filterRecords(
  records: HistoryRecord[],
  query: string,
  selectedDate: string | null,
): HistoryRecord[] {
  let result = records;

  if (selectedDate) {
    result = result.filter((r) => r.dateKey === selectedDate);
  }

  if (query && query.trim()) {
    const q = query.trim().toLowerCase();
    result = result.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.url.toLowerCase().includes(q) ||
        r.domain.toLowerCase().includes(q),
    );
  }

  return result.sort((a, b) => b.visitTime.getTime() - a.visitTime.getTime());
}

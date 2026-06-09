export interface HistoryRecord {
  id: string;
  title: string;
  url: string;
  domain: string;
  visitTime: Date;
  dateKey: string;
}

export interface DailyStats {
  date: string;
  dateLabel: string;
  count: number;
}

export interface DomainStats {
  domain: string;
  count: number;
  percentage: number;
  color: string;
}

export interface WordCloudItem {
  text: string;
  value: number;
}

export interface OverviewStats {
  totalRecords: number;
  totalDomains: number;
  peakDate: string;
  peakCount: number;
  dateRange: string;
}

export type ParserType = "chrome" | "firefox" | "csv" | "json" | "unknown";

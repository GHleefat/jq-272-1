import { useMemo } from "react";
import { ExternalLink, Clock } from "lucide-react";
import { useHistoryStore } from "../store/historyStore";
import { filterRecords } from "../utils/statistics";
import { formatDateTime, formatTime, truncateText } from "../utils/formatters";

export function RecordList() {
  const records = useHistoryStore((s) => s.records);
  const selectedDate = useHistoryStore((s) => s.selectedDate);
  const searchQuery = useHistoryStore((s) => s.searchQuery);

  const filtered = useMemo(
    () => filterRecords(records, searchQuery, selectedDate),
    [records, searchQuery, selectedDate],
  );

  if (records.length === 0) {
    return (
      <div className="glass-card rounded-2xl p-12 border border-dark-500/20 text-center">
        <p className="text-dark-400 text-sm">暂无记录</p>
      </div>
    );
  }

  const grouped = useMemo(() => {
    const map = new Map<string, typeof filtered>();
    filtered.forEach((r) => {
      const list = map.get(r.dateKey) || [];
      list.push(r);
      map.set(r.dateKey, list);
    });
    return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filtered]);

  return (
    <div className="glass-card rounded-2xl border border-dark-500/20 overflow-hidden animate-fade-in">
      <div className="px-5 py-4 border-b border-dark-500/20 flex items-center justify-between">
        <h3 className="font-display text-lg text-dark-100">
          浏览记录
          {filtered.length > 0 && (
            <span className="ml-2 text-xs text-dark-400 font-mono">
              {filtered.length} 条结果
            </span>
          )}
        </h3>
      </div>

      <div className="max-h-[520px] overflow-y-auto scrollbar-thin">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-dark-400 text-sm">
            没有匹配的记录，试试其他关键词
          </div>
        ) : (
          grouped.map(([date, list]) => (
            <div
              key={date}
              className="border-b border-dark-500/10 last:border-b-0"
            >
              <div className="px-5 py-2.5 bg-dark-800/30 sticky top-0 backdrop-blur-sm">
                <p className="text-xs font-mono text-primary-400">
                  {date}
                  <span className="ml-2 text-dark-500">{list.length} 条</span>
                </p>
              </div>
              {list.map((r) => (
                <a
                  key={r.id}
                  href={r.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block px-5 py-3.5 hover:bg-dark-700/40 transition-colors group"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-sm text-dark-100 truncate group-hover:text-primary-300 transition-colors">
                          {truncateText(r.title, 80)}
                        </p>
                        <ExternalLink className="w-3 h-3 text-dark-500 group-hover:text-primary-400 flex-shrink-0 transition-colors" />
                      </div>
                      <p className="text-xs text-dark-500 truncate font-mono">
                        {r.url}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-dark-500 flex-shrink-0">
                      <Clock className="w-3 h-3" />
                      <span>{formatTime(r.visitTime)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-dark-700/60 text-xs text-dark-300 font-mono border border-dark-600/30">
                      {r.domain}
                    </span>
                    <span className="text-dark-600 text-xs">
                      {formatDateTime(r.visitTime)}
                    </span>
                  </div>
                </a>
              ))}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

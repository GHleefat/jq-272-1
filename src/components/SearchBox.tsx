import { Search, X } from "lucide-react";
import { useHistoryStore } from "../store/historyStore";

export function SearchBox() {
  const searchQuery = useHistoryStore((s) => s.searchQuery);
  const setSearchQuery = useHistoryStore((s) => s.setSearchQuery);
  const selectedDate = useHistoryStore((s) => s.selectedDate);
  const setSelectedDate = useHistoryStore((s) => s.setSelectedDate);
  const totalRecords = useHistoryStore((s) => s.records.length);

  return (
    <div className="glass-card rounded-2xl p-4 border border-dark-500/20 animate-fade-in">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索标题、URL、域名..."
            className="w-full pl-11 pr-10 py-3 rounded-xl bg-dark-900/60 border border-dark-500/30 text-dark-100 placeholder-dark-500 text-sm focus:outline-none focus:border-primary-500/50 focus:ring-2 focus:ring-primary-500/20 transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-dark-600/60 hover:bg-dark-500/80 flex items-center justify-center text-dark-300 transition-colors"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {selectedDate && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-full bg-accent-500/15 border border-accent-500/30 text-accent-300 text-xs animate-fade-in">
              <span>📅 {selectedDate}</span>
              <button
                type="button"
                onClick={() => setSelectedDate(null)}
                className="w-5 h-5 rounded-full bg-accent-500/20 hover:bg-accent-500/40 flex items-center justify-center transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}
          <div className="px-3 py-2 rounded-full bg-dark-700/50 border border-dark-500/30 text-dark-300 text-xs">
            {totalRecords} 条记录
          </div>
        </div>
      </div>
    </div>
  );
}

import { useMemo, useCallback } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { useHistoryStore } from "../store/historyStore";
import { groupByDate } from "../utils/statistics";
import { formatFullDate } from "../utils/formatters";

function CustomTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{
    payload: { date: string; count: number; dateLabel: string };
  }>;
}) {
  if (!active || !payload || !payload.length) return null;
  const data = payload[0].payload;
  return (
    <div className="glass-card-strong rounded-xl px-4 py-3 border border-dark-500/30 shadow-xl">
      <p className="text-dark-100 text-sm font-medium">
        {formatFullDate(data.date)}
      </p>
      <p className="text-primary-300 text-lg font-display mt-1">
        {data.count}{" "}
        <span className="text-xs text-dark-400 font-mono">次访问</span>
      </p>
    </div>
  );
}

export function TimelineChart() {
  const records = useHistoryStore((s) => s.records);
  const selectedDate = useHistoryStore((s) => s.selectedDate);
  const setSelectedDate = useHistoryStore((s) => s.setSelectedDate);

  const data = useMemo(() => groupByDate(records), [records]);

  const handleClick = useCallback(
    (entry: { date: string } | null) => {
      if (!entry) return;
      if (selectedDate === entry.date) {
        setSelectedDate(null);
      } else {
        setSelectedDate(entry.date);
      }
    },
    [selectedDate, setSelectedDate],
  );

  if (records.length === 0) {
    return (
      <div className="glass-card rounded-2xl p-8 border border-dark-500/20 min-h-[320px] flex items-center justify-center">
        <p className="text-dark-400 text-sm">暂无数据</p>
      </div>
    );
  }

  const maxCount = Math.max(...data.map((d) => d.count), 1);

  return (
    <div className="glass-card rounded-2xl p-5 border border-dark-500/20 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-display text-lg text-dark-100">访问时间轴</h3>
          <p className="text-dark-400 text-xs mt-0.5">点击柱子可筛选当天记录</p>
        </div>
        {selectedDate && (
          <div className="px-3 py-1 rounded-full bg-accent-500/15 border border-accent-500/30 text-accent-300 text-xs animate-fade-in">
            已选择: {selectedDate}
          </div>
        )}
      </div>

      <div className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
          >
            <defs>
              <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity={0.9} />
                <stop offset="100%" stopColor="#10b981" stopOpacity={0.3} />
              </linearGradient>
              <linearGradient id="barSelected" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity={1} />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity={0.5} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="rgba(100,116,139,0.1)"
            />
            <XAxis
              dataKey="dateLabel"
              tick={{ fill: "#64748b", fontSize: 11 }}
              axisLine={{ stroke: "rgba(100,116,139,0.2)" }}
              tickLine={false}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fill: "#64748b", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
              domain={[0, "auto"]}
            />
            <Tooltip
              content={<CustomTooltip />}
              cursor={{ fill: "rgba(16,185,129,0.05)" }}
            />
            <Bar
              dataKey="count"
              radius={[6, 6, 0, 0]}
              onClick={(entry) => handleClick(entry)}
              cursor="pointer"
              animationDuration={800}
              animationEasing="ease-out"
              maxBarSize={36}
            >
              {data.map((entry, i) => {
                const intensity = Math.max(0.4, entry.count / maxCount);
                const isSelected = selectedDate === entry.date;
                return (
                  <Cell
                    key={i}
                    fill={
                      isSelected ? "url(#barSelected)" : "url(#barGradient)"
                    }
                    fillOpacity={isSelected ? 1 : 0.3 + intensity * 0.7}
                  />
                );
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

import { useMemo } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { useHistoryStore } from "../store/historyStore";
import { getTopDomains } from "../utils/statistics";

interface CustomLabelProps {
  cx: number;
  cy: number;
  midAngle: number;
  innerRadius: number;
  outerRadius: number;
  percent: number;
  index: number;
}

const RADIAN = Math.PI / 180;

function renderCustomLabel({
  cx,
  cy,
  midAngle,
  outerRadius,
  percent,
  index,
  data,
}: CustomLabelProps & { data: { domain: string }[] }) {
  if (percent < 0.05) return null;
  const radius = outerRadius + 14;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text
      x={x}
      y={y}
      fill="#94a3b8"
      textAnchor={x > cx ? "start" : "end"}
      dominantBaseline="central"
      fontSize="10"
      fontFamily="JetBrains Mono, monospace"
    >
      {data[index]?.domain?.length > 14
        ? data[index].domain.slice(0, 14) + "…"
        : data[index]?.domain}{" "}
      {`(${(percent * 100).toFixed(0)}%)`}
    </text>
  );
}

function CustomTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{
    name: string;
    value: number;
    payload: { domain: string; count: number; percentage: number };
  }>;
}) {
  if (!active || !payload || !payload.length) return null;
  const data = payload[0].payload;
  return (
    <div className="glass-card-strong rounded-xl px-4 py-3 border border-dark-500/30 shadow-xl">
      <p className="text-dark-100 text-sm font-medium font-mono">
        {data.domain}
      </p>
      <p className="text-primary-300 text-lg font-display mt-1">
        {data.count}{" "}
        <span className="text-xs text-dark-400 font-mono">
          次访问 ({data.percentage}%)
        </span>
      </p>
    </div>
  );
}

export function DomainPieChart() {
  const records = useHistoryStore((s) => s.records);
  const setSearchQuery = useHistoryStore((s) => s.setSearchQuery);

  const domainStats = useMemo(() => getTopDomains(records, 10), [records]);

  if (records.length === 0) {
    return (
      <div className="glass-card rounded-2xl p-8 border border-dark-500/20 min-h-[320px] flex items-center justify-center">
        <p className="text-dark-400 text-sm">暂无数据</p>
      </div>
    );
  }

  return (
    <div className="glass-card rounded-2xl p-5 border border-dark-500/20 animate-fade-in">
      <div className="mb-3">
        <h3 className="font-display text-lg text-dark-100">域名分布</h3>
        <p className="text-dark-400 text-xs mt-0.5">点击域名可搜索相关记录</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-center">
        <div className="h-[260px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <defs>
                {domainStats.map((d, i) => (
                  <linearGradient
                    key={i}
                    id={`pieGrad-${i}`}
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor={d.color} stopOpacity={1} />
                    <stop offset="100%" stopColor={d.color} stopOpacity={0.6} />
                  </linearGradient>
                ))}
              </defs>
              <Tooltip content={<CustomTooltip />} />
              <Pie
                data={domainStats}
                dataKey="count"
                nameKey="domain"
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={90}
                paddingAngle={3}
                label={(props) =>
                  renderCustomLabel({ ...props, data: domainStats })
                }
                labelLine={{ stroke: "rgba(100,116,139,0.3)", strokeWidth: 1 }}
                animationDuration={800}
                animationEasing="ease-out"
                onClick={(entry) => setSearchQuery(entry.domain)}
                cursor="pointer"
              >
                {domainStats.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={`url(#pieGrad-${index})`}
                    stroke="rgba(15,23,42,0.8)"
                    strokeWidth={2}
                  />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="space-y-1.5 max-h-[260px] overflow-y-auto scrollbar-thin pr-2">
          {domainStats.map((d, i) => (
            <button
              key={d.domain}
              type="button"
              onClick={() => setSearchQuery(d.domain)}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-dark-700/50 transition-all text-left group"
            >
              <span
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{
                  backgroundColor: d.color,
                  boxShadow: `0 0 8px ${d.color}50`,
                }}
              />
              <span className="flex-1 truncate text-sm text-dark-200 group-hover:text-dark-100 font-mono">
                {d.domain}
              </span>
              <span className="text-xs text-dark-400 font-mono">{d.count}</span>
              <div className="w-16 h-1.5 bg-dark-700 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${d.percentage}%`,
                    backgroundColor: d.color,
                  }}
                />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

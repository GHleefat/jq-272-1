import { useMemo } from "react";
import { FileText, Globe, Flame, Calendar } from "lucide-react";
import { useHistoryStore } from "../store/historyStore";
import { getOverviewStats } from "../utils/statistics";

interface StatCardProps {
  icon: React.ElementType;
  label: string;
  value: string | number;
  sub?: string;
  gradient: string;
  delay: number;
}

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  gradient,
  delay,
}: StatCardProps) {
  return (
    <div
      className="glass-card rounded-2xl p-5 border border-dark-500/20 animate-slide-up hover:border-primary-500/30 transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-primary-500/5"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-dark-400 text-xs mb-1.5 tracking-wide uppercase">
            {label}
          </p>
          <p className="font-display text-3xl text-dark-100 font-semibold">
            {value}
          </p>
          {sub && <p className="text-dark-500 text-xs mt-1.5">{sub}</p>}
        </div>
        <div
          className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center opacity-90`}
        >
          <Icon className="w-5 h-5 text-dark-900" />
        </div>
      </div>
    </div>
  );
}

export function StatsCards() {
  const records = useHistoryStore((s) => s.records);
  const stats = useMemo(() => getOverviewStats(records), [records]);

  if (records.length === 0) return null;

  const cards: StatCardProps[] = [
    {
      icon: FileText,
      label: "浏览记录",
      value: stats.totalRecords.toLocaleString(),
      sub: "条已解析记录",
      gradient: "from-primary-400 to-primary-300",
      delay: 50,
    },
    {
      icon: Globe,
      label: "网站数量",
      value: stats.totalDomains,
      sub: "个独立域名",
      gradient: "from-accent-400 to-accent-300",
      delay: 150,
    },
    {
      icon: Flame,
      label: "访问峰值",
      value: stats.peakCount,
      sub: stats.peakDate !== "-" ? `${stats.peakDate}` : undefined,
      gradient: "from-rose-400 to-pink-300",
      delay: 250,
    },
    {
      icon: Calendar,
      label: "时间范围",
      value: "",
      sub: stats.dateRange,
      gradient: "from-indigo-400 to-violet-300",
      delay: 350,
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {cards.map((c, i) => (
        <StatCard key={i} {...c} />
      ))}
    </div>
  );
}

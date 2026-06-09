import { FileUpload } from "../components/FileUpload";
import { useHistoryStore } from "../store/historyStore";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Activity, Search, PieChart, Calendar } from "lucide-react";

export function ImportPage() {
  const records = useHistoryStore((s) => s.records);
  const error = useHistoryStore((s) => s.error);
  const navigate = useNavigate();

  useEffect(() => {
    if (records.length > 0) {
      navigate("/dashboard");
    }
  }, [records, navigate]);

  return (
    <div className="relative min-h-screen flex flex-col">
      <header className="relative z-10 w-full px-6 py-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center glow-primary">
              <Activity className="w-5 h-5 text-dark-900" />
            </div>
            <div>
              <h1 className="font-display text-xl text-dark-100 leading-none">
                浏览轨迹
              </h1>
              <p className="text-dark-500 text-xs mt-1 font-mono">
                browsing history analyzer
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 py-12">
        <div className="text-center mb-12 animate-slide-up">
          <h2 className="font-display text-5xl md:text-6xl text-dark-100 leading-tight mb-4">
            找回<span className="gradient-text">遗忘的</span>
            <br />
            浏览记忆
          </h2>
          <p className="text-dark-400 text-base md:text-lg max-w-xl mx-auto mt-6">
            导入浏览器历史记录，通过时间轴、词云和域名统计
            <br className="hidden md:block" />
            可视化回顾你的上网轨迹，支持全文搜索
          </p>
        </div>

        {error && (
          <div className="mb-6 px-5 py-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm animate-fade-in max-w-xl">
            {error}
          </div>
        )}

        <div
          className="w-full animate-slide-up"
          style={{ animationDelay: "100ms" }}
        >
          <FileUpload />
        </div>

        <div
          className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl w-full animate-slide-up"
          style={{ animationDelay: "200ms" }}
        >
          {[
            { icon: Calendar, label: "时间轴", desc: "每日访问量" },
            { icon: Search, label: "全文搜索", desc: "标题/URL/域名" },
            { icon: PieChart, label: "域名统计", desc: "Top 访问网站" },
            { icon: Activity, label: "关键词词云", desc: "浏览兴趣分析" },
          ].map((f, i) => (
            <div
              key={i}
              className="glass-card rounded-2xl p-4 text-center border border-dark-500/20 hover:border-primary-500/30 transition-all hover:-translate-y-1"
            >
              <f.icon className="w-5 h-5 text-primary-400 mx-auto mb-2" />
              <p className="text-dark-100 text-sm font-medium">{f.label}</p>
              <p className="text-dark-500 text-xs mt-1">{f.desc}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="relative z-10 px-6 py-6 text-center">
        <p className="text-dark-600 text-xs font-mono">
          纯本地解析 · 数据不会上传任何服务器
        </p>
      </footer>

      <div className="fixed top-20 left-10 w-40 h-40 rounded-full bg-primary-500/10 blur-3xl pointer-events-none animate-float" />
      <div
        className="fixed bottom-20 right-10 w-56 h-56 rounded-full bg-accent-500/10 blur-3xl pointer-events-none animate-float"
        style={{ animationDelay: "1s" }}
      />
    </div>
  );
}

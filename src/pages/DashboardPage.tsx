import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Activity, ArrowLeft, RotateCcw, FileText } from "lucide-react";
import { useHistoryStore } from "../store/historyStore";
import { FileUpload } from "../components/FileUpload";
import { StatsCards } from "../components/StatsCards";
import { TimelineChart } from "../components/TimelineChart";
import { WordCloudChart } from "../components/WordCloudChart";
import { DomainPieChart } from "../components/DomainPieChart";
import { SearchBox } from "../components/SearchBox";
import { RecordList } from "../components/RecordList";

export function DashboardPage() {
  const records = useHistoryStore((s) => s.records);
  const fileName = useHistoryStore((s) => s.fileName);
  const clearAll = useHistoryStore((s) => s.clearAll);
  const error = useHistoryStore((s) => s.error);
  const navigate = useNavigate();

  useEffect(() => {
    if (records.length === 0 && !error) {
      navigate("/");
    }
  }, [records, error, navigate]);

  if (records.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-pulse w-8 h-8 rounded-full border-2 border-primary-500 border-t-transparent mx-auto mb-4" />
          <p className="text-dark-400 text-sm">加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen">
      <header className="relative z-10 w-full px-6 py-4 sticky top-0 backdrop-blur-xl bg-dark-900/40 border-b border-dark-500/20">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="flex items-center gap-2 px-3 py-2 rounded-full bg-dark-700/50 hover:bg-dark-700 text-dark-300 hover:text-dark-100 text-sm transition-all border border-dark-500/30"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>返回</span>
            </button>

            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center glow-primary">
                <Activity className="w-4 h-4 text-dark-900" />
              </div>
              <div>
                <h1 className="font-display text-lg text-dark-100 leading-none">
                  浏览轨迹
                </h1>
                {fileName && (
                  <p className="text-dark-500 text-xs mt-0.5 font-mono flex items-center gap-1">
                    <FileText className="w-3 h-3" />
                    {fileName}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <FileUpload variant="compact" />
            <button
              type="button"
              onClick={() => {
                clearAll();
                navigate("/");
              }}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-dark-700/50 hover:bg-rose-500/20 hover:border-rose-500/30 text-dark-300 hover:text-rose-300 text-sm transition-all border border-dark-500/30"
            >
              <RotateCcw className="w-4 h-4" />
              <span>清空</span>
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-7xl mx-auto px-6 py-8 space-y-6">
        <StatsCards />

        <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
          <div className="xl:col-span-3">
            <TimelineChart />
          </div>
          <div className="xl:col-span-2">
            <WordCloudChart />
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
          <div className="xl:col-span-2">
            <DomainPieChart />
          </div>
          <div className="xl:col-span-3 space-y-4">
            <SearchBox />
            <RecordList />
          </div>
        </div>
      </main>

      <footer className="relative z-10 px-6 py-8 text-center">
        <p className="text-dark-600 text-xs font-mono">
          纯本地解析 · 数据不会上传任何服务器
        </p>
      </footer>
    </div>
  );
}

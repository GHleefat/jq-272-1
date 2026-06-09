import { useCallback, useRef, useState } from "react";
import { Upload, FileText, Database, Sparkles } from "lucide-react";
import { parseHistoryFile } from "../utils/parsers";
import { useHistoryStore } from "../store/historyStore";
import { useNavigate } from "react-router-dom";
import { mockRecords } from "../data/mockData";
import { cn } from "../lib/utils";

interface FileUploadProps {
  variant?: "full" | "compact";
}

export function FileUpload({ variant = "full" }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const setRecords = useHistoryStore((s) => s.setRecords);
  const setLoading = useHistoryStore((s) => s.setLoading);
  const setError = useHistoryStore((s) => s.setError);
  const isLoading = useHistoryStore((s) => s.isLoading);
  const navigate = useNavigate();

  const handleFile = useCallback(
    async (file: File) => {
      setLoading(true);
      setError(null);
      try {
        const records = await parseHistoryFile(file);
        if (records.length === 0) {
          setError("未解析到任何记录，请检查文件格式是否正确");
          setLoading(false);
          return;
        }
        setRecords(records, file.name);
        navigate("/dashboard");
      } catch (e) {
        setError("解析文件时出错");
      } finally {
        setLoading(false);
      }
    },
    [setLoading, setError, setRecords, navigate],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  const handleDemoClick = () => {
    setRecords(mockRecords, "示例数据");
    navigate("/dashboard");
  };

  if (variant === "compact") {
    return (
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="flex items-center gap-2 px-4 py-2 rounded-full bg-primary-500/10 hover:bg-primary-500/20 border border-primary-500/30 text-primary-300 text-sm transition-all hover:scale-[1.02] active:scale-[0.98]"
      >
        <Upload className="w-4 h-4" />
        <span>导入文件</span>
        <input
          ref={inputRef}
          type="file"
          accept=".html,.htm,.json,.csv"
          className="hidden"
          onChange={handleChange}
        />
      </button>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={cn(
          "relative cursor-pointer rounded-3xl glass-card-strong p-12 border-2 border-dashed transition-all duration-300",
          isDragging
            ? "border-primary-400 bg-primary-500/10 scale-[1.02] glow-primary"
            : "border-dark-500/40 hover:border-primary-500/50 hover:bg-dark-700/60",
        )}
      >
        <div className="flex flex-col items-center text-center gap-6">
          <div
            className={cn(
              "w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-400/30 to-accent-400/30 flex items-center justify-center animate-pulse-soft",
            )}
          >
            <Database className="w-10 h-10 text-primary-300" />
          </div>

          <div>
            <h3 className="font-display text-3xl text-dark-100 mb-2">
              拖放浏览记录文件
            </h3>
            <p className="text-dark-400 text-sm">
              支持 Chrome / Firefox / Safari 导出的{" "}
              <code className="text-primary-300">HTML</code>、
              <code className="text-primary-300">JSON</code>、
              <code className="text-primary-300">CSV</code> 格式
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              className={cn(
                "px-6 py-3 rounded-full font-medium text-sm transition-all",
                "bg-gradient-to-r from-primary-500 to-primary-400",
                "text-dark-900 shadow-lg shadow-primary-500/25",
                "hover:shadow-xl hover:shadow-primary-500/40",
                "hover:scale-[1.03] active:scale-[0.97]",
                "disabled:opacity-60 disabled:cursor-not-allowed",
              )}
              disabled={isLoading}
            >
              {isLoading ? "解析中..." : "选择文件"}
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleDemoClick();
              }}
              className="flex items-center gap-2 px-6 py-3 rounded-full font-medium text-sm bg-dark-700/80 hover:bg-dark-600/80 text-dark-200 border border-dark-500/50 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <Sparkles className="w-4 h-4 text-accent-400" />
              <span>加载示例数据</span>
            </button>
          </div>

          <input
            ref={inputRef}
            type="file"
            accept=".html,.htm,.json,.csv"
            className="hidden"
            onChange={handleChange}
          />
        </div>

        <div className="absolute -bottom-6 left-1/2 -translate-x-1/2">
          {isDragging && (
            <div className="absolute inset-0 flex items-center justify-center rounded-3xl bg-dark-900/60 backdrop-blur-sm">
              <p className="text-primary-300 text-sm">松开以开始解析</p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            icon: FileText,
            label: "Chrome / Edge",
            tip: "书签管理器 → 导出书签 HTML",
          },
          {
            icon: FileText,
            label: "Firefox",
            tip: "书签 → 管理书签 → 导入和备份 → 导出为 JSON / HTML",
          },
          {
            icon: FileText,
            label: "通用 CSV",
            tip: "title,url,time 格式的 CSV 文件",
          },
        ].map((item, i) => (
          <div
            key={i}
            className="glass-card rounded-2xl p-5 border border-dark-500/20 hover:border-primary-500/20 transition-all hover:-translate-y-0.5"
          >
            <item.icon className="w-6 h-6 text-primary-400 mb-3" />
            <p className="text-dark-100 text-sm font-medium mb-1">
              {item.label}
            </p>
            <p className="text-dark-400 text-xs">{item.tip}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

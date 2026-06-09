import { useMemo } from "react";
import { useHistoryStore } from "../store/historyStore";
import { extractKeywords } from "../utils/keywordExtractor";
import { getWordCloudColor } from "../utils/keywordExtractor";
import type { WordCloudItem } from "../types";

const ROTATIONS = [0, 0, 0, 0, 90, -90];

function seededRandom(seed: number) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

function layoutWords(words: WordCloudItem[], width: number, height: number) {
  const placed: Array<{
    item: WordCloudItem;
    x: number;
    y: number;
    fontSize: number;
    rotation: number;
    width: number;
    height: number;
    color: string;
  }> = [];

  const cx = width / 2;
  const cy = height / 2;

  words.forEach((item, idx) => {
    const fontSize = item.value;
    const rotation = ROTATIONS[idx % ROTATIONS.length];
    const textWidth =
      fontSize * item.text.length * (rotation === 0 ? 0.55 : 0.7);
    const textHeight = fontSize * 1.1;

    let placedSuccess = false;
    let angle = 0;
    let radius = 0;
    const step = 1.5;
    const maxRadius = Math.min(width, height) / 2;

    while (!placedSuccess && radius < maxRadius) {
      const x = cx + radius * Math.cos(angle) - textWidth / 2;
      const y = cy + radius * Math.sin(angle) - textHeight / 2;

      if (
        x < 5 ||
        y < 5 ||
        x + textWidth > width - 5 ||
        y + textHeight > height - 5
      ) {
        angle += step;
        if (angle >= Math.PI * 2) {
          angle = 0;
          radius += 8;
        }
        continue;
      }

      let collision = false;
      for (const p of placed) {
        if (
          x < p.x + p.width &&
          x + textWidth > p.x &&
          y < p.y + p.height &&
          y + textHeight > p.y
        ) {
          collision = true;
          break;
        }
      }

      if (!collision) {
        placed.push({
          item,
          x,
          y,
          fontSize,
          rotation,
          width: textWidth,
          height: textHeight,
          color: getWordCloudColor(item, idx),
        });
        placedSuccess = true;
      }

      angle += step + seededRandom(idx * 100 + radius) * 0.5;
      if (angle >= Math.PI * 2) {
        angle = 0;
        radius += 6;
      }
    }
  });

  return placed;
}

export function WordCloudChart() {
  const records = useHistoryStore((s) => s.records);
  const setSearchQuery = useHistoryStore((s) => s.setSearchQuery);

  const words = useMemo(() => {
    const titles = records.map((r) => r.title);
    return extractKeywords(titles, 60);
  }, [records]);

  const placedWords = useMemo(() => layoutWords(words, 520, 300), [words]);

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
        <h3 className="font-display text-lg text-dark-100">关键词词云</h3>
        <p className="text-dark-400 text-xs mt-0.5">
          基于标题生成，点击词可搜索
        </p>
      </div>

      <div className="h-[280px] flex items-center justify-center overflow-hidden">
        {placedWords.length === 0 ? (
          <p className="text-dark-400 text-sm">暂无关键词</p>
        ) : (
          <svg viewBox="0 0 520 300" className="w-full h-full max-h-[280px]">
            {placedWords.map((pw, i) => (
              <text
                key={`${pw.item.text}-${i}`}
                x={pw.x + pw.width / 2}
                y={pw.y + pw.height / 2}
                fontSize={pw.fontSize}
                fill={pw.color}
                textAnchor="middle"
                dominantBaseline="central"
                style={{
                  cursor: "pointer",
                  fontWeight:
                    pw.fontSize > 40 ? 700 : pw.fontSize > 25 ? 500 : 400,
                  transition: "all 0.2s ease",
                  fontFamily: '"JetBrains Mono", monospace',
                  opacity: 0,
                  animation: `fadeIn 0.5s ease-out ${i * 20}ms forwards`,
                }}
                transform={`rotate(${pw.rotation} ${pw.x + pw.width / 2} ${pw.y + pw.height / 2})`}
                onMouseEnter={(e) => {
                  e.currentTarget.style.opacity = "1";
                  e.currentTarget.style.filter =
                    "drop-shadow(0 0 6px currentColor)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.opacity = "0.9";
                  e.currentTarget.style.filter = "none";
                }}
                onClick={() => setSearchQuery(pw.item.text)}
              >
                {pw.item.text}
              </text>
            ))}
          </svg>
        )}
      </div>
    </div>
  );
}

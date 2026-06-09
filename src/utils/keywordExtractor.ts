import { STOP_WORDS, WORD_CLOUD_COLORS } from "./constants";
import type { WordCloudItem } from "../types";

function tokenize(text: string): string[] {
  if (!text) return [];
  const normalized = text.toLowerCase();
  const words: string[] = [];

  const englishMatches = normalized.match(/[a-zA-Z]{3,}/g);
  if (englishMatches) {
    words.push(...englishMatches);
  }

  const chineseMatches = normalized.match(/[\u4e00-\u9fa5]{2,}/g);
  if (chineseMatches) {
    chineseMatches.forEach((seg) => {
      for (let i = 0; i < seg.length - 1; i++) {
        words.push(seg.slice(i, i + 2));
      }
    });
  }

  return words;
}

export function extractKeywords(
  titles: string[],
  topN: number = 80,
): WordCloudItem[] {
  const freq = new Map<string, number>();

  titles.forEach((title) => {
    const tokens = tokenize(title);
    tokens.forEach((token) => {
      if (!STOP_WORDS.has(token)) {
        freq.set(token, (freq.get(token) || 0) + 1);
      }
    });
  });

  const sorted = Array.from(freq.entries())
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, topN);

  if (sorted.length === 0) return [];

  const maxCount = sorted[0][1];
  const minCount = sorted[sorted.length - 1][1];
  const range = Math.max(1, maxCount - minCount);

  return sorted.map(([text, value], i) => ({
    text,
    value: Math.round(14 + ((value - minCount) / range) * 46),
    color: WORD_CLOUD_COLORS[i % WORD_CLOUD_COLORS.length],
  }));
}

export function getWordCloudColor(_item: WordCloudItem, index: number): string {
  return WORD_CLOUD_COLORS[index % WORD_CLOUD_COLORS.length];
}

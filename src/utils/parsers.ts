import type { HistoryRecord, ParserType } from "../types";
import { extractDomain, formatDateKey } from "./formatters";

let idCounter = 0;
function genId(): string {
  idCounter += 1;
  return `rec_${Date.now()}_${idCounter}`;
}

function createRecord(
  title: string,
  url: string,
  visitTime: Date,
): HistoryRecord {
  return {
    id: genId(),
    title: title || "(无标题)",
    url,
    domain: extractDomain(url),
    visitTime,
    dateKey: formatDateKey(visitTime),
  };
}

function detectParserType(filename: string, content: string): ParserType {
  const lower = filename.toLowerCase();
  if (lower.endsWith(".json")) {
    try {
      const parsed = JSON.parse(content);
      if (Array.isArray(parsed)) return "firefox";
      if (parsed && typeof parsed === "object") return "json";
    } catch {
      // ignore
    }
  }
  if (lower.endsWith(".csv")) return "csv";
  if (lower.endsWith(".html") || lower.endsWith(".htm")) return "chrome";
  return "unknown";
}

function parseChromeHtml(content: string): HistoryRecord[] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(content, "text/html");
  const records: HistoryRecord[] = [];

  const links = doc.querySelectorAll("a[HREF], a[href]");
  links.forEach((a) => {
    const url = a.getAttribute("HREF") || a.getAttribute("href") || "";
    const title = a.textContent?.trim() || "";
    const addDateAttr =
      a.getAttribute("ADD_DATE") || a.getAttribute("add_date") || "";
    let visitTime = new Date();

    if (addDateAttr) {
      const ts = parseInt(addDateAttr, 10);
      if (!isNaN(ts)) {
        if (addDateAttr.length > 10) {
          visitTime = new Date(ts);
        } else {
          visitTime = new Date(ts * 1000);
        }
      }
    }

    if (url) {
      records.push(createRecord(title, url, visitTime));
    }
  });

  if (records.length > 0) return records;

  const rows = doc.querySelectorAll("table tr");
  rows.forEach((row) => {
    const cells = row.querySelectorAll("td");
    if (cells.length >= 2) {
      const title = cells[0]?.textContent?.trim() || "";
      const urlCell = cells[1]?.querySelector("a");
      const url =
        urlCell?.getAttribute("href") || cells[1]?.textContent?.trim() || "";
      const dateText = cells[2]?.textContent?.trim() || "";
      let visitTime = new Date();
      if (dateText) {
        const parsed = new Date(dateText);
        if (!isNaN(parsed.getTime())) visitTime = parsed;
      }
      if (url) records.push(createRecord(title, url, visitTime));
    }
  });

  return records;
}

function parseFirefoxJson(content: string): HistoryRecord[] {
  try {
    const data = JSON.parse(content);
    const records: HistoryRecord[] = [];

    function walk(node: unknown) {
      if (Array.isArray(node)) {
        node.forEach(walk);
        return;
      }
      if (node && typeof node === "object") {
        const obj = node as Record<string, unknown>;
        if (obj.uri || obj.url) {
          const url = String(obj.uri || obj.url || "");
          const title = String(obj.title || obj.name || "");
          let visitTime = new Date();
          if (obj.lastVisitDate) {
            const ts = Number(obj.lastVisitDate);
            if (!isNaN(ts)) visitTime = new Date(ts);
          } else if (obj.dateAdded) {
            const ts = Number(obj.dateAdded);
            if (!isNaN(ts)) visitTime = new Date(ts);
          } else if (obj.time) {
            const ts = Number(obj.time);
            if (!isNaN(ts)) visitTime = new Date(ts * 1000);
          }
          if (url) records.push(createRecord(title, url, visitTime));
        }
        if (obj.children) walk(obj.children);
      }
    }

    walk(data);
    return records;
  } catch {
    return [];
  }
}

function parseCsv(content: string): HistoryRecord[] {
  const records: HistoryRecord[] = [];
  const lines = content.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) return records;

  const headerLine = lines[0].toLowerCase();
  const headers = headerLine
    .split(/[,\t]/)
    .map((h) => h.trim().replace(/"/g, ""));

  const titleIdx = headers.findIndex((h) =>
    ["title", "name", "网页标题", "标题"].includes(h),
  );
  const urlIdx = headers.findIndex((h) =>
    ["url", "uri", "href", "link", "网址", "链接"].includes(h),
  );
  const timeIdx = headers.findIndex((h) =>
    [
      "time",
      "date",
      "visit_time",
      "visittime",
      "timestamp",
      "访问时间",
      "时间",
    ].includes(h),
  );

  if (urlIdx === -1) return records;

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i]
      .split(/[,\t]/)
      .map((c) => c.trim().replace(/^"|"$/g, ""));
    const url = cols[urlIdx] || "";
    if (!url) continue;
    const title = titleIdx >= 0 ? cols[titleIdx] || "" : "";
    let visitTime = new Date();
    if (timeIdx >= 0 && cols[timeIdx]) {
      const ts = Number(cols[timeIdx]);
      if (!isNaN(ts)) {
        visitTime = new Date(ts > 1e12 ? ts : ts * 1000);
      } else {
        const parsed = new Date(cols[timeIdx]);
        if (!isNaN(parsed.getTime())) visitTime = parsed;
      }
    }
    records.push(createRecord(title, url, visitTime));
  }

  return records;
}

export async function parseHistoryFile(file: File): Promise<HistoryRecord[]> {
  const content = await file.text();
  const type = detectParserType(file.name, content);

  switch (type) {
    case "chrome":
      return parseChromeHtml(content);
    case "firefox":
    case "json":
      return parseFirefoxJson(content);
    case "csv":
      return parseCsv(content);
    default:
      return parseChromeHtml(content)
        .concat(parseFirefoxJson(content))
        .concat(parseCsv(content));
  }
}

## 1. 架构设计

```mermaid
flowchart TB
    A["浏览器层"] --> B["React 前端应用"]
    B --> C["文件解析模块"]
    B --> D["可视化图表模块"]
    B --> E["搜索过滤模块"]
    C --> F["本地数据状态管理"]
    F --> D
    F --> E
    D --> G["Recharts 时间轴"]
    D --> H["词云组件"]
    D --> I["Recharts 饼图"]
```

## 2. 技术说明

- **前端框架**：React@18 + TypeScript
- **构建工具**：Vite
- **样式方案**：TailwindCSS@3
- **图表库**：Recharts（柱状图、饼图）
- **词云**：react-d3-cloud
- **状态管理**：React hooks (useState/useContext)
- **后端**：无（纯前端本地应用，所有数据在浏览器内存中处理）
- **数据库**：无（本地浏览器内存存储）

## 3. 路由定义

| 路由 | 用途 |
|-------|---------|
| / | 数据导入页面（默认） |
| /dashboard | 仪表盘主页面 |

## 4. 数据模型

### 4.1 数据模型定义

```mermaid
erDiagram
    HISTORY_RECORD {
        string id PK
        string title
        string url
        string domain
        datetime visitTime
        string dateKey
    }
```

### 4.2 TypeScript 类型定义

```typescript
interface HistoryRecord {
  id: string;
  title: string;
  url: string;
  domain: string;
  visitTime: Date;
  dateKey: string; // YYYY-MM-DD
}

interface DailyStats {
  date: string;
  count: number;
}

interface DomainStats {
  domain: string;
  count: number;
  percentage: number;
}

interface WordCloudItem {
  text: string;
  value: number;
}

interface AppState {
  records: HistoryRecord[];
  selectedDate: string | null;
  searchQuery: string;
  isLoading: boolean;
  error: string | null;
}
```

## 5. 文件解析支持格式

1. **Chrome HTML导出**：解析 `<table>` 或 `<a>` 标签中的标题、URL、时间
2. **Firefox JSON导出**：解析 JSON 数组结构
3. **通用CSV格式**：解析逗号分隔，含 title/url/visit_time 列
4. **示例数据**：内置 mock 数据用于体验

## 6. 核心模块文件结构

```
src/
├── components/
│   ├── FileUpload.tsx       # 文件上传组件
│   ├── StatsCards.tsx       # 统计概览卡片
│   ├── TimelineChart.tsx    # 时间轴柱状图
│   ├── WordCloudChart.tsx   # 词云组件
│   ├── DomainPieChart.tsx   # 域名饼图
│   ├── SearchBox.tsx        # 搜索框
│   └── RecordList.tsx       # 网页记录列表
├── pages/
│   ├── ImportPage.tsx       # 数据导入页
│   └── DashboardPage.tsx    # 仪表盘页
├── utils/
│   ├── parsers/
│   │   ├── chromeParser.ts  # Chrome HTML解析
│   │   ├── firefoxParser.ts # Firefox JSON解析
│   │   └── csvParser.ts     # CSV解析
│   ├── domainExtractor.ts   # 域名提取工具
│   ├── keywordExtractor.ts  # 关键词提取用于词云
│   └── stopWords.ts         # 停用词表
├── types/
│   └── index.ts             # 类型定义
├── data/
│   └── mockData.ts          # 示例数据
├── App.tsx
├── main.tsx
└── index.css
```

export const signalIds = [
  "timezone",
  "language",
  "fonts",
  "vendorFonts",
  "cnBrowser",
  "deviceVendor",
  "intlLocale",
  "timezoneOffset",
  "emoji",
] as const;

export type SignalId = (typeof signalIds)[number];

export type RiskBand = "low" | "medium" | "high";

export type SignalDefinition = {
  id: SignalId;
  name: string;
  shortName: string;
  weight: number;
  description: string;
};

export type SignalInput = {
  id: SignalId;
  measured: boolean;
  value: string | null;
  score: number | null;
  evidence?: string[];
};

export type SignalResult = SignalInput & {
  name: string;
  weight: number;
  contribution: number;
  hit: boolean;
};

export type ScoreResult = {
  app: "dog-cc";
  estimate: boolean;
  lang: "zh" | "en";
  score: number;
  rawContribution: number;
  band: RiskBand;
  verdict: string;
  message: string;
  coverage: {
    measuredWeight: number;
    totalWeight: number;
  };
  signals: SignalResult[];
  note: string;
};

export const signalDefinitions: SignalDefinition[] = [
  {
    id: "timezone",
    name: "系统时区",
    shortName: "时区",
    weight: 26,
    description: "Claude Code 可读取操作系统时区, 浏览器也能看到同一个关键线索。",
  },
  {
    id: "language",
    name: "浏览器语言",
    shortName: "语言",
    weight: 20,
    description: "语言偏好能暴露 zh-CN、zh-Hans 等中文环境痕迹。",
  },
  {
    id: "fonts",
    name: "已安装中文字体",
    shortName: "中文字体",
    weight: 16,
    description: "通过 Canvas 字宽差异估算常见中文字体是否存在。",
  },
  {
    id: "vendorFonts",
    name: "国产厂商字体",
    shortName: "厂商字体",
    weight: 10,
    description: "检测 HarmonyOS Sans、MiSans、OPPO Sans 等厂商字体线索。",
  },
  {
    id: "cnBrowser",
    name: "国产浏览器 / WebView",
    shortName: "浏览器",
    weight: 8,
    description: "根据 User-Agent 与浏览器品牌识别国产浏览器或内置 WebView。",
  },
  {
    id: "deviceVendor",
    name: "国产品牌设备",
    shortName: "设备",
    weight: 6,
    description: "通过 UA 与 UA-CH 品牌识别华为、小米、OPPO、vivo 等设备痕迹。",
  },
  {
    id: "intlLocale",
    name: "Intl 区域设置",
    shortName: "Intl",
    weight: 6,
    description: "Intl 默认 locale 往往来自系统区域与浏览器配置。",
  },
  {
    id: "timezoneOffset",
    name: "时区偏移",
    shortName: "UTC 偏移",
    weight: 4,
    description: "UTC+8 偏移是中国大陆环境的弱信号。",
  },
  {
    id: "emoji",
    name: "Emoji 渲染风格",
    shortName: "Emoji",
    weight: 4,
    description: "不同系统 emoji 字形会泄露平台风格, 属于低权重辅助信号。",
  },
];

export const signalDefinitionMap = new Map(signalDefinitions.map((item) => [item.id, item]));

export const totalWeight = signalDefinitions.reduce((sum, item) => sum + item.weight, 0);

export function clampScore(score: number | null): number | null {
  if (score === null || Number.isNaN(score)) return null;
  return Math.max(0, Math.min(1, score));
}

export function resolveLang(input?: string | null): "zh" | "en" {
  if (!input) return "zh";
  return input.toLowerCase().startsWith("en") ? "en" : "zh";
}

export function bandFromScore(score: number): RiskBand {
  if (score >= 61) return "high";
  if (score >= 31) return "medium";
  return "low";
}

export function verdictForBand(band: RiskBand, lang: "zh" | "en") {
  const zh = {
    low: ["低风险", "狗狗暂时没闻到明显中国环境味道"],
    medium: ["中风险", "有几项线索很像 Claude 中国用户"],
    high: ["高风险", "你看起来非常像 Claude 中国用户"],
  } as const;
  const en = {
    low: ["Low risk", "dog-cc does not smell a strong China setup"],
    medium: ["Medium risk", "Several signals look like a Claude China setup"],
    high: ["High risk", "You look very much like a Claude China user"],
  } as const;
  const table = lang === "en" ? en : zh;
  return {
    verdict: table[band][0],
    message: table[band][1],
  };
}

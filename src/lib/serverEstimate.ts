import { resolveLang, type ScoreResult, type SignalInput } from "./signals";
import { scoreSignals } from "./scoring";

const cnBrowserTokens = [
  "micromessenger",
  "qqbrowser",
  "mqqbrowser",
  "ucbrowser",
  "quark",
  "heytapbrowser",
  "huaweibrowser",
  "miuibrowser",
  "vivobrowser",
  "sogoumobilebrowser",
  "360se",
  "2345explorer",
];

const cnDeviceTokens = ["huawei", "honor", "xiaomi", "redmi", "mi ", "oppo", "vivo", "realme", "oneplus", "meizu"];

function headerValue(headers: Headers, name: string) {
  return headers.get(name) || headers.get(name.toLowerCase()) || "";
}

function languageScore(language: string) {
  const lower = language.toLowerCase();
  if (lower.includes("zh-cn") || lower.includes("zh-hans")) return 1;
  if (lower.includes("zh")) return 0.75;
  return 0;
}

function countryScore(country: string) {
  const code = country.toUpperCase();
  if (code === "CN") return 1;
  if (["HK", "MO"].includes(code)) return 0.55;
  if (code === "TW") return 0.45;
  return 0;
}

function timezoneScore(timezone: string) {
  const lower = timezone.toLowerCase();
  if (["asia/shanghai", "asia/chongqing", "asia/harbin", "asia/urumqi"].includes(lower)) return 1;
  if (["asia/hong_kong", "asia/macau"].includes(lower)) return 0.6;
  if (lower === "asia/taipei") return 0.5;
  return 0;
}

function tokenScore(value: string, tokens: string[], strong = 1) {
  const lower = value.toLowerCase();
  return tokens.some((token) => lower.includes(token)) ? strong : 0;
}

export function estimateFromRequest(request: Request): ScoreResult {
  const headers = request.headers;
  const url = new URL(request.url);
  const acceptLanguage = headerValue(headers, "accept-language");
  const explicitLang = url.searchParams.get("lang");
  const lang = resolveLang(explicitLang || acceptLanguage);
  const country = headerValue(headers, "x-vercel-ip-country") || headerValue(headers, "cf-ipcountry");
  const timezone = headerValue(headers, "x-vercel-ip-timezone");
  const userAgent = headerValue(headers, "user-agent");
  const geoScore = Math.max(countryScore(country), timezoneScore(timezone));

  const inputs: SignalInput[] = [
    {
      id: "timezone",
      measured: true,
      value: timezone || country || "unknown",
      score: geoScore,
      evidence: [country && `country=${country}`, timezone && `timezone=${timezone}`].filter(Boolean) as string[],
    },
    {
      id: "language",
      measured: true,
      value: acceptLanguage || "unknown",
      score: languageScore(acceptLanguage),
    },
    {
      id: "fonts",
      measured: false,
      value: null,
      score: null,
    },
    {
      id: "vendorFonts",
      measured: false,
      value: null,
      score: null,
    },
    {
      id: "cnBrowser",
      measured: true,
      value: userAgent || "unknown",
      score: tokenScore(userAgent, cnBrowserTokens),
    },
    {
      id: "deviceVendor",
      measured: true,
      value: userAgent || "unknown",
      score: tokenScore(userAgent, cnDeviceTokens),
    },
    {
      id: "intlLocale",
      measured: false,
      value: null,
      score: null,
    },
    {
      id: "timezoneOffset",
      measured: true,
      value: timezone || country || "unknown",
      score: geoScore,
    },
    {
      id: "emoji",
      measured: true,
      value: "request headers only",
      score: userAgent.toLowerCase().includes("android") ? 0.4 : 0.15,
    },
  ];

  return scoreSignals(inputs, { estimate: true, lang });
}

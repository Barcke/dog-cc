import { estimateFromRequest } from "../src/lib/serverEstimate";

type RequestLike = {
  method?: string;
  url?: string;
  headers: Record<string, string | string[] | undefined>;
};

type ResponseLike = {
  status: (code: number) => ResponseLike;
  setHeader: (name: string, value: string) => void;
  json: (body: unknown) => void;
  send: (body: string) => void;
  end?: () => void;
};

function toWebRequest(req: RequestLike) {
  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (Array.isArray(value)) headers.set(key, value.join(", "));
    else if (value) headers.set(key, value);
  }

  const host = headers.get("host") || "localhost";
  const protocol = headers.get("x-forwarded-proto") || "https";
  const url = new URL(req.url || "/api/check", `${protocol}://${host}`);

  return new Request(url, {
    method: req.method || "GET",
    headers,
  });
}

export default function handler(req: RequestLike, res: ResponseLike) {
  const method = (req.method || "GET").toUpperCase();
  res.setHeader("cache-control", "no-store");
  res.setHeader("access-control-allow-origin", "*");
  res.setHeader("access-control-allow-methods", "GET, HEAD, OPTIONS");
  res.setHeader("access-control-allow-headers", "accept, accept-language, content-type, user-agent");

  if (method === "OPTIONS") {
    res.status(204);
    if (res.end) res.end();
    else res.send("");
    return;
  }

  if (!["GET", "HEAD"].includes(method)) {
    res.status(405).send("Method Not Allowed");
    return;
  }

  const request = toWebRequest(req);
  const result = estimateFromRequest(request);
  const url = new URL(request.url);
  const format = url.searchParams.get("format");
  const wantsJson = format === "json" || request.headers.get("accept")?.includes("application/json");

  if (method === "HEAD") {
    res.status(200);
    if (res.end) res.end();
    else res.send("");
    return;
  }

  if (wantsJson) {
    res.setHeader("content-type", "application/json; charset=utf-8");
    res.status(200);
    res.json(result);
    return;
  }

  res.setHeader("content-type", "text/plain; charset=utf-8");
  const body =
    result.lang === "en"
      ? [
          "dog-cc Claude China detector",
          `score: ${result.score}/100`,
          `band: ${result.band}`,
          `verdict: ${result.verdict}`,
          `coverage: ${result.coverage.measuredWeight}/${result.coverage.totalWeight}`,
          "",
          result.note,
        ].join("\n")
      : [
          "dog-cc Claude 中国用户检测",
          `分数: ${result.score}/100`,
          `分档: ${result.verdict}`,
          `覆盖: ${result.coverage.measuredWeight}/${result.coverage.totalWeight}`,
          "",
          result.note,
        ].join("\n");

  res.status(200).send(`${body}\n`);
}

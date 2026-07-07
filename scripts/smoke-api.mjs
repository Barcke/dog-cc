import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createRequire } from "node:module";
import ts from "typescript";

const outDir = await mkdtemp(join(tmpdir(), "dog-cc-api-"));
const require = createRequire(import.meta.url);

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function compileApi() {
  const options = {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
    moduleResolution: ts.ModuleResolutionKind.Node10,
    outDir,
    skipLibCheck: true,
    strict: true,
    lib: ["lib.es2022.d.ts", "lib.dom.d.ts"],
  };
  const rootNames = ["api/check.ts", "src/lib/signals.ts", "src/lib/scoring.ts", "src/lib/serverEstimate.ts"];
  const program = ts.createProgram(rootNames, options);
  const result = program.emit();
  const diagnostics = ts.getPreEmitDiagnostics(program).concat(result.diagnostics);

  if (diagnostics.length > 0) {
    const host = {
      getCanonicalFileName: (fileName) => fileName,
      getCurrentDirectory: () => process.cwd(),
      getNewLine: () => "\n",
    };
    throw new Error(ts.formatDiagnosticsWithColorAndContext(diagnostics, host));
  }
}

function createResponseRecorder() {
  return {
    statusCode: 0,
    headers: {},
    body: undefined,
    status(code) {
      this.statusCode = code;
      return this;
    },
    setHeader(name, value) {
      this.headers[name.toLowerCase()] = value;
    },
    json(body) {
      this.body = body;
    },
    send(body) {
      this.body = body;
    },
    end() {
      this.body = "";
    },
  };
}

async function callHandler(handler, req) {
  const res = createResponseRecorder();
  await handler(req, res);
  return res;
}

try {
  compileApi();
  const { default: handler } = require(join(outDir, "api/check.js"));
  const cnHeaders = {
    host: "dogcc.crystallinepetal.cn",
    "accept-language": "zh-CN,zh;q=0.9",
    "user-agent": "Mozilla/5.0 HuaweiBrowser MicroMessenger Android",
    "x-vercel-ip-country": "CN",
    "x-vercel-ip-timezone": "Asia/Shanghai",
  };

  const json = await callHandler(handler, {
    method: "get",
    url: "/api/check?format=json&lang=zh",
    headers: cnHeaders,
  });
  assert(json.statusCode === 200, `expected JSON status 200, got ${json.statusCode}`);
  assert(json.headers["content-type"] === "application/json; charset=utf-8", "expected JSON content type");
  assert(json.body?.app === "dog-cc", "expected dog-cc app marker");
  assert(json.body?.score === 97, `expected score 97, got ${json.body?.score}`);
  assert(json.body?.band === "high", `expected high band, got ${json.body?.band}`);
  assert(json.body?.coverage?.measuredWeight === 68, "expected API measured weight 68");

  const text = await callHandler(handler, {
    method: "GET",
    url: "/api/check",
    headers: {
      host: "dogcc.crystallinepetal.cn",
      "accept-language": "en-US,en;q=0.9",
      "user-agent": "Mozilla/5.0",
    },
  });
  assert(text.statusCode === 200, `expected text status 200, got ${text.statusCode}`);
  assert(String(text.body).includes("dog-cc Claude China detector"), "expected English text response");

  const options = await callHandler(handler, {
    method: "OPTIONS",
    url: "/api/check",
    headers: { host: "dogcc.crystallinepetal.cn" },
  });
  assert(options.statusCode === 204, `expected OPTIONS status 204, got ${options.statusCode}`);

  console.log("API smoke passed");
} finally {
  await rm(outDir, { recursive: true, force: true });
}

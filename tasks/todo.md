# Claude 中国用户检测项目调研

## Checklist

- [x] 检查当前仓库结构与本地约定
- [x] 调研目标站点页面内容与功能入口
- [x] 调研开源仓库技术栈与目录结构
- [x] 拆解浏览器端检测信号、权重与分档
- [x] 验证 `/api/check` 的 JSON 输出形态
- [x] 等待确认产品方向后进入设计文档与实现计划
- [x] 确认 `dog-cc` 产品设计与视觉方向
- [x] 生成原创狗狗头像资产
- [x] 搭建 Astro + TypeScript 项目
- [x] 实现九项浏览器本地检测
- [x] 实现特朗普形象扫描动画
- [x] 实现 `/api/check` curl/JSON 服务端估算
- [x] 实现结果分享与保存图片
- [x] 完成本地构建与 API 验证
- [x] 完成浏览器首屏截图验证
- [x] 接入“可疑”与“良民证”结果素材
- [x] 切换整体视觉为天蓝色主题
- [x] 处理可疑图白底融入页面背景
- [x] 重做 dog-cc 顶部 logo
- [x] 优化 curl 区块说明与命令排版
- [x] 修复逐项检测无结果的问题
- [x] 修复保存图片在无检测结果时的兜底
- [x] 替换正式域名 `https://dogcc.crystallinepetal.cn/`
- [x] 设置 GitHub 外链 `https://github.com/Barcke/dog-cc`
- [x] 增加微信二维码预留位
- [x] 增加 SEO/OG、robots、sitemap
- [x] 增加 README 与 Vercel 配置
- [x] 增加 API CORS、OPTIONS、HEAD 兜底
- [x] 配置本地 git remote origin
- [x] 增加专用 OG 分享图和 Web Manifest
- [x] 升级 Astro 7 并清零 npm audit
- [x] 增加 Node 22 运行时要求和 `.nvmrc`
- [x] 增加 `/zh/` 中文入口兼容重定向
- [x] 补充线上部署说明
- [x] 记录本轮用户反馈 lessons
- [x] 压缩首屏图片并切换页面引用到 WebP
- [x] 增加独立部署检查清单
- [x] 验证 GitHub 外链可访问
- [x] 增加 API smoke 验证脚本
- [x] 增加 GitHub Actions CI
- [x] 增加检测结果命中线索摘要
- [x] 将项目外链和微信二维码收纳为右上角分享挂件
- [ ] 完成 `dogcc.crystallinepetal.cn` 线上 DNS/Vercel 绑定验证

## Review

### 目标站点形态

- 单页检测工具，中英双语，中文入口为 `/zh/`。
- 核心交互是手动点击开始检测，逐项扫描，累加 0-100 风险分。
- 检测结果支持复制链接、原生分享、保存结果图片。
- 浏览器端强调纯本地检测，结果不上传。
- 另有 `/api/check` 给 curl/HTTP 使用，基于 IP 归属地和请求头估算。

### 检测信号

- 系统时区，权重 26。
- 浏览器语言，权重 20。
- 已安装中文字体，权重 16。
- 国产厂商字体，权重 10。
- 国产浏览器 / WebView，权重 8。
- 国产品牌设备，权重 6。
- Intl 区域设置，权重 6。
- 时区偏移，权重 4。
- Emoji 渲染风格，权重 4。

### 推荐开展方向

- 先做原创品牌与文案，不直接复刻站名、视觉资产和赞助内容。
- 技术路线优先采用 Astro + TypeScript + Vercel Function。
- 检测逻辑抽成共享 scorer，浏览器端和 API 端复用同一套纯函数。
- 第一版保留九项检测、分享图、curl API、隐私说明和 FAQ。
- 验证时覆盖本地构建、浏览器手测、模拟语言/UA 的 API 测试。

### 已确认方向

- 品牌名使用 `dog-cc`。
- 产品方向为“几乎同款但换原创品牌”。
- 检测深度保持与参考项目同等级别。
- 检测原理文案保留同样的信息结构：Claude Code 中转端点、系统时区、hostname、Unicode 隐写、九项浏览器可见指纹、curl API 估算。
- 视觉资产改为原创狗狗头像。
- 中间扫描动画改为特朗普形象的动画人物形象，不直接复用参考站吉祥物。

### 实现结果

- 使用 Astro + TypeScript 创建静态页面。
- 根目录 `api/check.ts` 提供 Vercel Function 风格的 curl/API 入口。
- 评分逻辑拆为 `src/lib/signals.ts`、`src/lib/scoring.ts`、`src/lib/serverEstimate.ts`。
- 用户提供的第一批特朗普图片已保存为 `public/assets/trump-scan.png` 与 `public/assets/trump-sleep.png`。
- 用户提供的第二批状态素材已保存为 `public/assets/trump-suspicious.png` 与 `public/assets/good-citizen-card.png`。
- 页面状态已调整为：低风险/待检测显示“良民证”，扫描中/中高风险显示“可疑”图。
- 整体视觉改为天蓝色主题，保留深海军蓝文字边框和少量风险红。
- 可疑图使用 `mix-blend-mode: multiply` 融入天蓝背景，减少原图白底方块感。
- 顶部 logo 改为更清晰的狗狗徽章和勾选标识。
- curl 区块拆成“文本结果”和“JSON 结果”两张命令卡片，并增加用途说明。
- 检测无结果根因：逐项扫描时只传入部分信号, `scoreSignals` 读取未检测信号的 `input.score` 抛错。
- 修复方式：未检测信号按 pending 处理, contribution 为 0, 页面继续逐项更新；检测异常时恢复按钮并展示失败文案。
- 保存图片增加 canvas context 兜底, 避免极端浏览器环境下静默失败。
- 正式域名已用于页面 canonical、OG、分享文本、保存图片和 curl 示例。
- GitHub 外链已指向 `https://github.com/Barcke/dog-cc`, 本地 `origin` 已指向 `git@github.com:Barcke/dog-cc.git`。
- 首页新增“项目外链”和“微信二维码”区，微信二维码目前是占位块。
- 新增 `README.md`、`vercel.json`、`public/robots.txt`、`public/sitemap.xml`。
- API 支持 `GET`、`HEAD`、`OPTIONS`，并返回 CORS 头。
- 新增 `public/og-image.svg` 和 `public/site.webmanifest`, 页面已配置 `theme-color`。
- Astro 已升级到 7.0.6, `npm audit --omit=dev` 返回 0 vulnerabilities。
- 项目要求 Node `>=22.12.0`, 本地验证使用 Node v22.22.2。
- `/zh` 与 `/zh/` 已配置重定向到首页, 避免中文入口 404。
- README 已补充 Vercel 构建、Node 版本、域名和 API 上线烟测说明。
- 首屏实际引用图已切换为 WebP: `public/assets/good-citizen-card.webp` 与 `public/assets/trump-suspicious.webp`。
- PNG 素材仍保留, 但已降尺寸减少仓库体积。
- 新增 `docs/deploy-checklist.md`, 明确 Vercel、DNS 与上线 smoke 命令。
- GitHub 仓库网页 `https://github.com/Barcke/dog-cc` 已返回 HTTP 200。
- `dogcc.crystallinepetal.cn` 当前直连 DNS 未解析, 代理链路 TLS 握手失败; 需要完成 DNS/Vercel 域名绑定后再验收线上页面。
- 新增 `scripts/smoke-api.mjs`, 覆盖 JSON、文本和 OPTIONS 三种 API 响应。
- 新增 `.github/workflows/ci.yml`, 在 main push 与 PR 上运行 `npm run verify`。
- GitHub Actions CI run `28875393665` 已完成, conclusion 为 `success`。
- 当前 `Documents` 工作区运行 Astro 命令会误报 Node v22.22.2 不支持, 干净临时目录验证正常; 推测仍是本目录文件提供器/运行器环境问题。
- 检测器内新增“线索摘要”区, 检测后展示命中数量、命中项、原因、分值、权重和实际取值。
- 已移除页面中部“项目外链/微信二维码”大块, 改为顶部右侧小型分享挂件, 保留线上、GitHub 与微信二维码占位入口。

### 对照参考站仍可后续增强

- 尚未实现英文页面 / 语言切换。
- 微信二维码仍是占位, 等实际二维码图片后替换。
- 线上域名 DNS/Vercel 绑定仍需在外部控制台完成。
- 本地 `astro dev` 不运行根目录 Vercel Function, API 真实联调用 Vercel 部署环境或 `vercel dev` 更合适。
- 页面内置原创 SVG 狗狗品牌头像。
- 首页包含检测器、九项信号、检测原理、curl 示例、隐私说明、复制/分享/保存图片入口。

### 验证结果

- 在 `/private/tmp/dog-cc-build3` 运行 `ASTRO_TELEMETRY_DISABLED=1 npm run check`：0 errors、0 warnings、0 hints。
- 在 `/private/tmp/dog-cc-build3` 运行 `ASTRO_TELEMETRY_DISABLED=1 npm run build`：构建成功，输出 static, 生成 `/` 和 `/zh/`。
- 在 `/private/tmp/dog-cc-build3` 运行 `./node_modules/.bin/tsc --noEmit`：通过。
- 临时编译 API 后用 Node 调用 handler：模拟 `CN + Asia/Shanghai + zh-CN + HuaweiBrowser/MicroMessenger` 返回 HTTP 200、高风险 97/100。
- 在 `/private/tmp/dog-cc-build3` 运行 `ASTRO_TELEMETRY_DISABLED=1 npm run verify`：覆盖 Astro check、TypeScript noEmit、API smoke、生产 build, 通过。
- GitHub Actions `CI` 第 1 次运行：`status=completed`, `conclusion=success`, head sha `1adf207a3c3dbe4aa3fd2a2a7d58ee6d86cf0e38`。
- `curl --noproxy '*' -I https://github.com/Barcke/dog-cc`：HTTP 200。
- `curl --noproxy '*' -I https://dogcc.crystallinepetal.cn/`：DNS 未解析。
- Headless Chromium 打开 `http://127.0.0.1:4321/` 生成首屏截图 `/private/tmp/dog-cc-home.png`：页面渲染正常, 天蓝主题、logo、良民证区域无明显破版。
- 生产预览中 `/assets/good-citizen-card.webp` 与 `/assets/trump-suspicious.webp` 均返回 HTTP 200, Content-Type 为 `image/webp`。
- 命中摘要通过 `paintResult()` 随检测进度更新, 未检测、命中、未命中三类状态均有用户可读提示。
- 启动本地服务后请求 `/`、`/assets/trump-scan.png`、`/assets/trump-sleep.png`：均返回 200。
- Playwright 交互点击验证在当前 REPL/沙箱中超时, 未取得自动点击截图；交互逻辑已通过源码检查、构建和 API handler 验证。

### 环境说明

- 当前项目位于 `Documents` 下，系统 `fileproviderd`/`bird` 高 CPU 导致本目录内 npm/astro/git 命令明显卡顿。
- 因此最终 check/build 在 `/private/tmp/dog-cc-build2` 的源码副本中完成。
- `.git` 目录存在，但 `git status` 一度报非仓库或卡住，后续如需提交需要先修复/确认仓库状态。

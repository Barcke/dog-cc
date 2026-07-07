# dog-cc

Claude 中国用户风险检测器。页面读取系统时区、浏览器语言、中文字体、国产厂商字体、国产浏览器、设备品牌、Intl locale、UTC+8 偏移与 emoji 风格九项本地信号, 估算当前环境是否像 Claude 中国用户。

线上地址: https://dogcc.crystallinepetal.cn/

GitHub: https://github.com/Barcke/dog-cc

## 本地开发

```bash
nvm use
npm install
ASTRO_TELEMETRY_DISABLED=1 npm run dev -- --host 127.0.0.1 --port 4321
```

## 构建验证

```bash
nvm use
ASTRO_TELEMETRY_DISABLED=1 npm run check
ASTRO_TELEMETRY_DISABLED=1 npm run build
ASTRO_TELEMETRY_DISABLED=1 npm run verify
```

## API

文本结果:

```bash
curl -H 'Accept-Language: zh-CN' https://dogcc.crystallinepetal.cn/api/check
```

JSON 结果:

```bash
curl 'https://dogcc.crystallinepetal.cn/api/check?format=json&lang=zh'
```

## 部署

- 静态页面由 Astro 构建到 `dist/`。
- `api/check.ts` 是 Vercel Function 入口。
- 自定义域名配置为 `dogcc.crystallinepetal.cn`。
- Vercel 项目建议使用 `npm run build`, Output Directory 使用 `dist`。
- Node.js 版本在 Vercel Project Settings 里选择 22.x。
- 域名 DNS 指向 Vercel 后, 确认 `https://dogcc.crystallinepetal.cn/api/check?format=json&lang=zh` 返回 JSON。
- `/zh` 与 `/zh/` 已重定向到首页, 兼容参考站的中文入口习惯。
- Node.js 版本要求 `>=22.12.0`, 本仓库提供 `.nvmrc`。
- 微信二维码预留位在首页“微信二维码”区。后续把二维码图片放到 `public/assets/wechat-qr.png`, 再替换 `src/pages/index.astro` 里的占位块。
- 分享图使用 `public/og-image.svg`。
- 详细上线检查见 `docs/deploy-checklist.md`。
- GitHub Actions 会在 `main` push 和 PR 上运行 `npm run verify`。

## 隐私

浏览器检测在本地运行, 不上传字体、设备或检测结果。API 模式只能根据 IP 归属地和请求头估算, 无法读取浏览器字体与 Intl 等本地私有信号。

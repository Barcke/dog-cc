# dog-cc 部署检查清单

## Vercel 项目

- Framework Preset: Astro
- Build Command: `npm run build`
- Output Directory: `dist`
- Node.js: 22.x
- GitHub Repository: `Barcke/dog-cc`

## 发布前验证

```bash
nvm use
npm ci
ASTRO_TELEMETRY_DISABLED=1 npm run verify
```

## 自定义域名

- Domain: `dogcc.crystallinepetal.cn`
- DNS 需要指向 Vercel 分配的目标记录。
- Vercel 域名状态显示 Valid 后, 再做下面的烟测。

## 上线烟测

```bash
curl -I https://dogcc.crystallinepetal.cn/
curl -I https://dogcc.crystallinepetal.cn/zh/
curl 'https://dogcc.crystallinepetal.cn/api/check?format=json&lang=zh'
curl -H 'Accept-Language: en-US' https://dogcc.crystallinepetal.cn/api/check
```

## 当前外部状态

- GitHub 仓库外链已可访问。
- `dogcc.crystallinepetal.cn` 直连 DNS 当前未解析到可访问地址, 需要完成 DNS/Vercel 域名绑定后再验收线上页面。

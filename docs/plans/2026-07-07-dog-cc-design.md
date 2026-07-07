# dog-cc Claude 中国用户检测器设计

## 目标

构建一个 `dog-cc` 品牌的 Claude 中国用户检测器。功能深度对齐参考站，但品牌、文案、视觉和动画资产原创。首屏直接提供检测工具，不做营销落地页。

## 用户体验

- 默认进入中文页面，页面标题为“你是 Claude 中国用户吗？”
- 用户点击开始检测后，页面逐项扫描九个信号，并实时更新分数。
- 中间动画使用用户提供的特朗普卡通图和证书图：
  - 良民证图作为待机、低风险状态。
  - 可疑思考图作为扫描、中高风险状态。
  - CSS 叠加天蓝扫描线、命中闪烁、风险色光圈。
- 结果展示低、中、高三档，并解释“这是估算，不是 Claude 官方判定”。
- 支持复制结果、浏览器原生分享、保存结果图片。

## 检测模型

总权重 100：

- 系统时区：26
- 浏览器语言：20
- 已安装中文字体：16
- 国产厂商字体：10
- 国产浏览器 / WebView：8
- 国产品牌设备：6
- Intl 区域设置：6
- UTC+8 偏移：4
- Emoji 渲染风格：4

单项得分范围为 0 到 1。单项得分大于等于 0.25 视为命中。总分分档：

- 低风险：0-30
- 中风险：31-60
- 高风险：61-100

## 技术结构

- Astro + TypeScript。
- `src/lib/signals.ts` 定义信号、权重、文案。
- `src/lib/scoring.ts` 负责加权分数、分档、贡献计算。
- `src/lib/serverEstimate.ts` 负责 API 可见信号估算。
- `src/pages/index.astro` 为主页面。
- `api/check.ts` 为 curl/API 入口。
- `public/assets/` 存放特朗普状态图与图标。

## API

`GET /api/check`

参数：

- `format=json|text`，默认根据 Accept 决定。
- `lang=zh|en`，默认根据 Accept-Language 决定。

API 只能读取 IP 地理位置、请求头、UA 与语言，因此返回 `estimate: true` 和覆盖权重。

## 验证

- `npm run build`
- `npm run check`
- 本地 API 请求验证 JSON 与 text 输出
- 桌面和移动视口截图检查
- 手动模拟不同语言、时区、UA 的关键路径

# 月老鳌烨颜值研究所

> **把颜值，说清楚。** 一套独立、透明、克制的中文八维审美分析网站。

[![React](https://img.shields.io/badge/React-19-11110F)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-11110F)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-11110F)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-8-11110F)](https://vite.dev/)
[![Tests](https://img.shields.io/badge/tests-51%20unit%20%2B%208%20E2E-795923)](#测试与验证)

> **独立体系声明**：本站是一套独立设计的审美评价体系，仅借鉴“骨相 + 五官 + 整体气质”的综合观察思路，**不是月老鳌烨官方算法、评分标准或官方产品**。所有分数、段位与排名均为 AI 主观审美估计，不构成医学、心理或职业建议。

**在线体验（GitHub Pages · 透明演示模式）**：<https://handsomeboy2007.github.io/yuelao-eye-lab/>  
**真实 AI 线上入口（Netlify · 可访问中国大陆）**：<https://yuelao-eye-lab.netlify.app/>  
代码仓库：<https://github.com/Handsomeboy2007/yuelao-eye-lab>

![首页预览](docs/screenshots/home-desktop.png)

---

## 1. 这是什么

一个真正可运行的全栈中文颜值分析 MVP。用户上传 1–4 张自然光人像照片，可选填写性别、年龄段、身高与分析侧重点，获得：

- **100 分制八维评分**：轮廓骨相 20、五官协调 20、眼部表现 15、鼻部表现 10、嘴唇与下颌 10、皮肤状态 10、比例对称 10、整体气质 5。总分严格等于八项相加。
- **每个维度的完整依据**：具体得分、评分理由、优势、当前呈现中的相对不足、改善方向。
- **四项综合判断**：原生颜值评价（可见底子估计）、当前照片呈现效果、外貌提升潜力、评分可信度。
- **现实定位**：普通人群位置、100 名同龄人中的估计排名区间、普通大学班级（按 40 人估算）竞争力、班草 / 校草级竞争力、日常社交优势——全部明确标注为 **AI 主观审美估计，不是真实统计排名**。
- **七类可执行建议**：发型、眉毛、皮肤、穿搭、体态、拍照、其他。每条都有“为什么改善、具体怎么做、预期效果、费用等级、优先级”。
- **精致报告页面**：环形总分仪表盘、雷达图、八维横条、A–J 十大板块、打印样式、可筛选的行动方案页。
- **移动端与 PWA**：手机响应式、添加到主屏幕、应用图标、完整静态应用外壳预缓存（包括按需加载的页面代码）。
- **V2 颜值实验室（`#/report/:id/lab`）**：每张照片可点开 6 个可见区域（眼睛、眉毛、鼻子、嘴唇、下颌轮廓、皮肤），查看局部放大图、0–10 分与具体注解；3 条明星 / 动漫氛围联想（2 位明星 + 1 个动漫角色）；有梗但不对五官人身攻击的轻吐槽；4 种明亮背景切换；只在浏览器本机 Canvas 调光色的“一键美颜”；五类五官手绘线稿的“找五官”自我对照。演示模式使用带明确标识的示例插画体验同一套交互。

设计语言：基础报告保留暖白纸张、墨黑、炭灰与少量旧金；V2 实验室改用明亮奶油 / 薄荷 / 蜜桃 / 晴空渐变背景、珊瑚橙强调色与圆润卡片，可在页面右上角随时切换，衬线大标题仍保持编辑感。

| 首页（手机） | 评分报告（桌面） | 行动方案（手机） |
| --- | --- | --- |
| ![首页手机端](docs/screenshots/home-mobile.png) | ![评分报告](docs/screenshots/report-desktop.png) | ![行动方案手机端](docs/screenshots/advice-mobile.png) |

**V2 颜值实验室**

| 五官放大镜（示例插画 · 桌面） | 手机端实验室（顶部） |
| --- | --- |
| ![颜值实验室五官放大镜](docs/screenshots/lab-explorer-desktop.png) | ![颜值实验室手机端](docs/screenshots/lab-mobile.png) |

更多 V2 截图：[实验室顶部](docs/screenshots/lab-desktop.png)、[氛围联想](docs/screenshots/lab-vibe-desktop.png)、[手机五官放大镜](docs/screenshots/lab-explorer-mobile.png)。

---

## 2. 当前实测状态（先说清楚）

| 项目 | 状态 | 说明 |
| --- | --- | --- |
| 首页、上传、预览、删除、可选资料、分析等待页、报告 A–J、行动方案、颜值实验室、评估体系、隐私说明 | ✅ 已实现并实测 | 桌面 1440px 与手机 390 / 412 / 360px 视口均完成走查，无横向溢出、无控制台报错 |
| V2 颜值实验室 | ✅ 已实现、已上线并实测 | 示例插画演示与真实模式上传照片均已用 Playwright 走通：点击鼻子 hotspot 出局部放大 data URL 与评分注解；4 个背景切换；3 条氛围联想；轻吐槽；一键美颜导出 JPEG；五类五官自测。真实 AI 报告也已输出 1 张照片的 photoAnalyses × 6 个区域、3 条 vibeMatches 与 humor；真实模式照片在页面刷新后只留在内存的预览会释放 |
| 多图上传与本机压缩 | ✅ 已实现并实测 | JPG / PNG / WEBP，最多 4 张，单张原图 ≤ 15 MB；浏览器内重编码为 JPEG 并按总大小自适应二次压缩 |
| 演示模式 | ✅ 已实现并实测 | 无密钥或纯静态托管时全程明示“演示模式”；报告为固定虚构示例，不分析照片、不发送给模型 |
| 真实多模态 AI 适配器 | ✅ 已真实实调 | 通过智谱免费 **GLM-4.6V-Flash** 成功分析一张真实公开人物肖像（NASA 公有领域照片），得到 68.5 分真实报告：8 维评分、7 类建议、1 张照片 × 6 个五官区域、3 条氛围联想、2 句轻吐槽。免费模型生成一份完整 V2 报告约需 2–3 分钟，繁忙时会 429；已加自动重试 / 备用免费模型降级。 |
| 服务端密钥与隐私 | ✅ 已实现 | 密钥只在 Vercel 服务端环境变量；Netlify 侧不读取密钥；照片请求与结果仅经过 Netlify Blobs 短期交接（读取后立即删除、任务记录 30 分钟有效期），不写入永久数据库、不用于训练；报告只存 `sessionStorage`；提供两步确认的“清除本机数据” |
| 真实模式限流 / CORS | ✅ 已实现并测试 | 单实例内存 IP 限流（默认 10 分钟 6 次，可用环境变量调整）；精确来源白名单；**Serverless 多实例之间不共享计数**，公开运营建议再加网关层限流 |
| GitHub Pages 工作流 | ✅ 已发布并验证 | 线上地址：<https://handsomeboy2007.github.io/yuelao-eye-lab/>（纯静态演示模式）。首页、上传、示例报告 8 维卡、示例行动方案 7 条建议均已用无头浏览器在线走通；manifest 与 service worker 正常注册，390px 手机视口无横向溢出 |
| Vercel 全栈部署 | ✅ 已部署并构建成功，⚠️ 中国大陆直连超时 | `vercel.json`、自包含的 `api/*.js` 与智谱环境变量已就绪；`*.vercel.app` 在中国大陆被 DNS 污染 / 阻断，真实入口使用 Netlify（见 6.1） |
| Netlify 正式入口 | ✅ 已上线、公开可访问、实测真实 AI | <https://yuelao-eye-lab.netlify.app/>；静态前端 + `netlify/functions/api.mjs` + 后台 `analyze-worker.mjs` + Netlify Blobs；`/api/health` 返回 `{"ok":true,"mode":"ai","model":"glm-4.6v-flash"}`；已用 Playwright 在浏览器里从上传真实公开肖像一路走到真实报告页（8 张维度卡、总分 71.5、无控制台报错），另一次 API 级实测得到总分 68.5、6 个五官区域、3 条氛围联想；免费模型一次完整分析约 2–4 分钟 |
| PWA / 添加到主屏幕 | ✅ 已构建验证，⚠️ 未做真机安装 | 生产构建下 service worker（缓存版本 v4）注册成功，预缓存完整静态外壳（含 V2 实验室 chunk 与示例插画）、0 项 API；断网后可打开首页、示例报告、示例行动方案与示例实验室。未在真实 iPhone / Android 设备上走安装界面，界面入口按第 8 节操作 |
| 自动化测试 | ✅ 全部通过 | 51 个 Vitest 单元 / HTTP 集成测试 + 8 个 Playwright 桌面 / 手机 E2E 用例 |

> 本 MVP **没有**用假数据冒充真实 AI。未配置 `AI_API_KEY` 时 `/api/health` 返回 `mode: "demo"`，上传页显示“演示模式”，分析页不做扫描动画而是显示“未进行图像分析”，报告与行动方案顶部持续显示“演示模式 · 以下为虚构示例”。

---

## 3. 快速开始（零基础）

### 3.1 需要先安装

- **Node.js 22.12 或更新版本**（推荐 LTS）：<https://nodejs.org/>
- **pnpm 11**：安装 Node 后，在终端运行 `corepack enable`，或按 <https://pnpm.io/installation> 安装。
- 本项目不需要 Python 即可运行；`tools/generate_assets.py` 仅用于重新生成图标与社交封面（需要 Pillow）。

### 3.2 本地启动

在项目目录打开终端（Windows 可用 PowerShell）：

```powershell
pnpm install
Copy-Item .env.example .env.local    # macOS / Linux: cp .env.example .env.local
pnpm dev
```

打开 <http://127.0.0.1:5173>。

- **什么都不填**：直接进入演示模式，可完整走通上传 → 分析 → 报告 → 行动方案，全部演示标识可见。
- **想启用真实 AI**：编辑 `.env.local`，至少填写 `AI_API_KEY`，按需修改 `AI_MODEL` / `AI_API_BASE_URL`，保存后重启 `pnpm dev`。上传页应显示“真实 AI 分析已连接”与模型名。

> 密钥绝不能写进任何以 `VITE_` 开头的变量，也不要提交 `.env.local`。`.gitignore` 已忽略所有 `.env*`（`.env.example` 除外）。
> 请使用 VS Code、记事本等编辑器保存为 UTF-8（无 BOM）；旧版 Windows PowerShell 的 `Set-Content -Encoding utf8` 可能写入 BOM，导致第一行变量名无法识别。

### 3.3 常用命令

```powershell
pnpm dev          # 本地开发（含 /api 本地适配）
pnpm build        # 类型检查 + 生产构建到 dist/
pnpm preview      # 预览生产构建：http://127.0.0.1:4173
pnpm typecheck    # TypeScript 检查
pnpm test         # Vitest：51 个单元 / HTTP 集成测试
pnpm test:e2e     # Playwright：8 个桌面 + 手机端到端测试
```

**E2E 浏览器说明**：Windows 上 Playwright 默认使用系统已安装的 Microsoft Edge；其他系统请先运行 `pnpm exec playwright install chromium`。如要手动指定，可设置 `PW_CHANNEL=msedge` 或 `PW_CHANNEL=chromium`。

---

## 4. 界面与页面

| 路径 | 页面 | 内容 |
| --- | --- | --- |
| `#/` | 首页 | 主视觉仪表盘、八维框架、底子与照片的区别、报告内容预览、流程、评价边界、FAQ、最终 CTA |
| `#/upload` | 上传 / 分析前 | 拖拽或选择多图、类型标注、放大预览、删除、自动压缩、可选资料、成人授权确认、模式检测 |
| `#/analyzing` | 分析中 | 本机预览、模式明示、真实 AI 计时等待；失败时展示具体错误与重试 / 返回，不静默切换演示数据 |
| `#/report/:id` | 评分报告 | 综合评分环、四项叙事、可信度；**B** 八维图表 + 逐项卡；**C/D** 优劣势；**E/F/G** 现实定位与竞争力；**H** 发型穿搭；**I** 提升优先级；**J** 总结 + 局限 |
| `#/report/:id/advice` | 提升建议 | 七类建议卡片、优先级 / 费用筛选、费用说明、执行原则、打印 / 存为 PDF、清除数据 |
| `#/report/:id/lab` | 颜值实验室（V2） | 每张照片 6 个可点五官区域 → 局部放大 + 0–10 分 + 注解；3 条氛围联想；有梗点评；4 种明亮背景；一键美颜（本机 Canvas，只调光色不改五官）；五类五官图鉴自测 |
| `#/report/demo`、`#/report/demo/advice`、`#/report/demo/lab` | 虚构示例 | 不读取真实报告；持续展示演示横幅；实验室固定用示例插画演示交互，适合部署验证与演示 |
| `#/methodology` | 评估体系 | 独立体系声明、八维定义、评分锚点、固定排名映射表、AI 流程、环境变量、明确不做的事 |
| `#/privacy` | 隐私说明 | 收集范围、照片处理、保留时间、第三方、删除方式、未成年人、安全边界 |
| 其他 | 404 | 中文提示与返回入口 |

一些交互细节：

- 上传照片后第一张自动作为“主视角”，可逐张标注“正面照 / 侧面照 / 半身照 / 自动判断”。
- 删除某张照片只移除本机预览；如果压缩预算不足，会自动逐步二次压缩直到满足服务端大小限制。
- 报告页有粘性章节导航；行动方案页按“优先级优先、同级保持七类顺序”显示卡片。
- 分析页取消 / 返回修改照片不会丢失内存中的已选照片；刷新或关闭标签页会清除（这是隐私设计，不是 bug）。
- 真实 AI 分析成功后，压缩后的预览仍只在当前标签页内存中保留给实验室的五官放大镜与一键美颜；不写入浏览器持久化存储。刷新、关闭标签页、新分析成功或点“清除本机数据”时释放；演示模式仍在分析后立即释放。
- 总结页、行动方案页与实验室的“清除本机数据”需点击两次确认：第一步变为“再次点击确认清除”，第二步删除 v2 报告并释放待分析照片 / 实验室预览。

---

## 5. 真实 AI 接入

### 5.1 环境变量

完整模板见 [`.env.example`](.env.example)。

| 变量 | 必填 | 默认 | 说明 |
| --- | --- | --- | --- |
| `AI_API_KEY` | 真实模式必填 | 空 | 服务端调用密钥；为空 → 演示模式 |
| `AI_MODEL` | 否 | `gpt-4.1-mini` | 支持图像输入的 OpenAI 兼容模型 |
| `AI_API_BASE_URL` | 否 | `https://api.openai.com/v1` | OpenAI 兼容接口基础地址，不要以 `/chat/completions` 结尾（也可直接写完整地址） |
| `AI_JSON_MODE` | 否 | `true` | 发送 `response_format: {"type":"json_object"}`；个别兼容服务不支持时设为 `false` |
| `AI_MAX_OUTPUT_TOKENS` | 否 | `24000` | 单次输出上限（范围 1000–32000）；V2 的完整 JSON 用 9000 会被截断，默认提高到 24000 给模型留足闭合 JSON 的空间。旧的 `AI_MAX_TOKENS` 已废弃 |
| `AI_TEMPERATURE` | 否 | `0.25` | 降低随意性 |
| `AI_PROVIDER_TIMEOUT_MS` | 否 | `240000` | 服务端模型超时，最大 285000；Vercel Hobby 的 Fluid Compute 现在允许 `maxDuration: 300`。旧的 `AI_TIMEOUT_MS` 已废弃 |
| `AI_IMAGE_URL_MODE` | 否 | `data_url` | 图片传参方式；智谱要求 `raw_base64`（裸 base64），OpenAI 等保持默认 `data_url` |
| `AI_THINKING` | 否 | `default` | 不发送该字段；可设 `enabled` / `disabled`。智谱 GLM-4.6V-Flash 建议 `disabled` 以提速并减少推理 token |
| `ALLOWED_ORIGINS` | 否 | 空（仅同源） | 逗号分隔的完整 origin，例如 `https://yourname.github.io` |
| `RATE_LIMIT_MAX` | 否 | `6` | 真实模式每 IP 每窗口最大分析次数；`0` 关闭基础限流 |
| `RATE_LIMIT_WINDOW_MS` | 否 | `600000` | 限流窗口（毫秒） |
| `VITE_API_BASE_URL` | 否 | 空（同源 `/api`） | **前端构建时变量（公开）**；指向独立后端域名，例如 `https://your-api.vercel.app`，不要带 `/api` |

### 5.2 API 契约

- `GET /api/health` → `{ ok: true, mode: "ai" | "demo", model: string | null, reason?: string }`。**只**暴露模式和模型名，不返回密钥或接口地址。
- `POST /api/analyze`（`Content-Type: application/json`）

```jsonc
{
  "images": [
    { "dataUrl": "data:image/jpeg;base64,...", "photoType": "front" } // auto | front | side | half
  ],
  "profile": { "gender": "male", "ageBand": "25-30", "heightCm": 178, "focus": ["bone", "photo"] }, // 全部可选
  "adultConfirmed": true // 必须为 true；否则 400
}
```

成功：`200 { ok: true, report: AnalysisReport }`；`report.mode` 为 `"ai"` 或 `"demo"`。

当前 Netlify 线上入口为了绕开 30 秒网关上限，`POST /api/analyze` 返回 `202 { ok: true, jobId, status: "pending" }`。随后轮询 `GET /api/analyze-status?id=<jobId>`：`{ ok: true, status: "pending" }` → `{ ok: true, status: "done", report: AnalysisReport }`，失败则为统一错误格式。报告结果领取后即从 Netlify Blobs 删除；本地 Vite API 与 Vercel 直连仍走上面的同步 200 报告分支。

错误统一为 `{ ok: false, error: { code, message, retryable } }`，包括 `INVALID_INPUT`、`AI_AUTH_FAILED`、`AI_TIMEOUT`、`AI_RATE_LIMITED`、`AI_OUTPUT_INVALID`、`AI_REFUSED_*`、`RATE_LIMITED`、`ORIGIN_NOT_ALLOWED` 等。**失败不会自动返回演示报告。**

### 5.3 调用流程

1. 浏览器校验照片并压成 JPEG（最长边 ≤ 1600 px，quality 0.86）；总 data URL 长度限制 3.2M 字符，超出时本机自适应再压缩。
2. `/api/analyze` 用 Zod 校验请求；未配置密钥则返回虚构 `demo` 报告。
3. 真实模式调用 `{AI_API_BASE_URL}/chat/completions`，以 `image_url` data URL 输入多张照片，system prompt 内置八维定义、锚点、安全边界与输出 schema（含 V2 逐张五官 `photoAnalyses`、`vibeMatches`、`humor`）。
4. AI 返回文本 → 从 Markdown 代码围栏（如有）提取 JSON；对尾随逗号、未转义引号 / 换行等小语法瑕疵用 `jsonrepair` 容错 → 对常见偏差做本地规范化（根节点误包成数组时解包、`advice` 少于七类时给缺失分类加上明确标为“暂无额外建议”的占位、`humor.lines` 不足时补通用提醒）→ Zod 校验（6 个区域齐全、3 条氛围联想同时含明星与动漫、幽默 2–4 句等）→ 再校验 `photoAnalyses` 是否逐张覆盖所有上传照片。在 260 秒预算内最多自动重试两次；仍失败返回明确错误。为适配免费模型偏精炼的中文，过高的最低字数门槛已适当放宽（结构和数量仍严格）。
5. 服务端用八项之和计算总分，按固定映射计算段位、排名区间、班级和班草 / 校草结论；模型不能自编这些数字。区域评分会夹紧到 0–10；近似框归一化到 0–1 并夹紧到画面内，区域顺序按眼睛→眉毛→鼻子→嘴唇→下颌轮廓→皮肤规范排序。
6. 报告只含文字 / 数值 / 归一化近似框，不包含任何照片或 data URL；客户端只把 AI 报告存入 `sessionStorage`（键 `yuelao-eye.report.v2`）。照片预览另存在一个非持久化的内存 store 中，仅用于本次标签页的实验室交互。

### 5.4 智谱 GLM-4.6V-Flash 免费配置（零成本云端的首选）

智谱目前的 **GLM-4.6V-Flash** 是免费视觉模型（官方模型概览标注：128K 上下文、32K 最大输出，支持图片理解与思考开关；免费政策/速率限制以官方页面为准），接口为 OpenAI 兼容的 Chat Completions。在 Vercel 或 `.env.local` 中按下面这组值填写即可：

| 变量 | 值 |
| --- | --- |
| `AI_API_KEY` | 你在 [智谱开放平台](https://open.bigmodel.cn/) 创建的 API Key（不要提交到仓库） |
| `AI_MODEL` | `glm-4.6v-flash` |
| `AI_API_BASE_URL` | `https://open.bigmodel.cn/api/paas/v4` |
| `AI_IMAGE_URL_MODE` | `raw_base64` |
| `AI_THINKING` | `disabled` |
| `AI_JSON_MODE` | `true`；若服务商报 response_format 不支持，再改为 `false` |
| `AI_MAX_OUTPUT_TOKENS` | `24000`（上限 32000） |
| `AI_PROVIDER_TIMEOUT_MS` | `240000`（最大 285000；Vercel 分析函数 maxDuration 为 300 秒） |

参考：[GLM-4.6V-Flash 官方文档](https://docs.bigmodel.cn/cn/guide/models/free/glm-4.6v-flash.md) · [智谱快速开始与 API Key](https://docs.bigmodel.cn/cn/guide/start/quick-start.md) · [模型概览](https://docs.bigmodel.cn/cn/guide/start/model-overview.md)。如果部署到 Vercel，整个项目同源即可，无需设置 `VITE_API_BASE_URL` 或 `ALLOWED_ORIGINS`。

智谱免费模型可能返回 `429`（高峰期限流）。当前适配器在 `glm-4.6v-flash` 被限流时会自动尝试同账号的备用免费模型 `glm-4.1v-thinking-flash`；仍失败时把服务商的中文提示传到页面，不会伪造报告。免费模型的额度、并发与繁忙程度以智谱官方为准，若长期限流可稍后再试、换模型或给智谱账户充值后改用付费视觉模型。

> 生产环境的 Netlify 异步任务会在 `Vercel` 分析函数上等待最多 300 秒；`AI_MAX_OUTPUT_TOKENS` 建议保持 24000，`AI_PROVIDER_TIMEOUT_MS` 建议 240000。V2 报告字段多，9000 tokens 可能把 JSON 截断；旧部署里残留的 `AI_MAX_TOKENS` / `AI_TIMEOUT_MS` 已不再被代码读取，可按需删除。

### 5.5 服务商兼容性提示

- 需要支持 **Chat Completions 风格的多图 `image_url` 输入**。只支持文本或需要不同消息格式的服务商需自行加适配层。
- 默认模型为 `gpt-4.1-mini`，你可以改成自己账号可用的视觉模型（例如 `gpt-4o` 或兼容平台的视觉模型名）。
- 个别兼容服务即使模型支持图像，也不支持 `response_format: json_object`：设置 `AI_JSON_MODE=false`，提示词会继续要求只返回 JSON。
- 部分推理模型不支持 `temperature` / `max_tokens` 字段，或响应较慢；请选择常规多模态模型，必要时调小 `AI_MODEL` 推理开销。默认模型超时 240 秒（可在 Vercel 上利用最长 300 秒的函数窗口）。
- 第三方服务商的数据保留 / 训练政策由你选择的服务商决定。请选择适合你合规要求的 API 方案（例如具备零保留 / 不训练选项的企业配置）。
- 正式上线前，请自己用真实密钥完整跑通一次，并检查模型返回的中文质量与结构稳定性。本仓库无法代替这一步。

---

## 6. 上线方式 A：Vercel（推荐，真实 AI 最省事）

Vercel 可以同时托管静态前端与 `/api/*` 服务端函数，**不需要跨域配置**，最适合完整功能。

1. 把本项目推送到一个 GitHub 仓库（见第 7 节前半段）。仓库根目录应直接是 `package.json` 所在目录。
2. 打开 <https://vercel.com>，用 GitHub 登录 → **Add New… → Project** → 选择该仓库。
3. Framework Preset 会识别为 **Vite**；Build Command 使用 `pnpm build`，Output Directory 为 `dist`（`vercel.json` 已写明，通常不用手改）。
4. 在 **Environment Variables** 填入：
   - `AI_API_KEY` = 你的模型 API 密钥（必填，用于启用真实模式）
   - `AI_MODEL` = 你的视觉模型名（可选，默认 `gpt-4.1-mini`）
   - `AI_API_BASE_URL` = 对应的 OpenAI 兼容地址（可选）
   - 其他调优变量按 `.env.example` 可选填。
5. 点击 **Deploy**。完成后打开分配的 `https://<project>.vercel.app/`。
6. 验证：进入“开始分析”，模式卡片应显示“真实 AI 分析已连接”与模型名。上传清晰单人自然光照片、勾选成年人确认并提交，等待报告。
7. 以后修改环境变量后需要 **Redeploy** 才会生效；不要在 `VITE_*` 变量里放密钥。

也可以在安装 Vercel CLI 后于项目目录执行 `pnpm dlx vercel` 并按提示操作；网页导入对零基础更友好。

> Vercel Hobby 的函数最长执行时间、带宽和调用配额以你注册时的官方政策为准。本项目把分析函数的 `maxDuration` 设为 **300 秒**（2026 年 Fluid Compute 的 Hobby 默认/最大时长），模型超时默认 240 秒；若账号计划或平台政策变化不允许，可调整这两个值或改用响应更快的模型。

### 6.1 当前线上入口：Netlify 前端 + 异步任务 + Vercel 分析后端

2026-12 实测在中国大陆访问 `*.vercel.app` 会超时；因此本站正式入口改为：

**<https://yuelao-eye-lab.netlify.app/>**

- **Netlify**：托管 Vite 静态前端，并运行 `netlify/functions/api.mjs`（创建任务 / 查询结果）与 `netlify/functions/analyze-worker.mjs`（`background: true` 后台函数）。
- **Vercel**：仍运行真正的 `/api/analyze`、`/api/health`；`AI_API_KEY` 只保存在 Vercel 环境变量里，Netlify 不需要也不会读取密钥。两个云平台之间的服务端请求不带浏览器 Origin，Netlify 自身域名也在 `server/cors.ts` 的内置可信前端 origin 中。
- **为什么异步**：Netlify 的 redirects proxy rewrite 硬超时为 26 秒，普通同步函数入口约 30 秒会被网关以 `Inactivity Timeout` 中断；30 秒根本不够多模态模型生成完整 V2 JSON。因此 `POST /api/analyze` 只创建任务并立即返回 `202 { ok: true, jobId }`，浏览器每 2 秒轮询 `GET /api/analyze-status?id=<jobId>`；Netlify 后台函数有 15 分钟窗口，它调用 Vercel 的 300 秒函数并在完成后把报告交给下一次轮询。
- **临时存储**：可能达到数 MB 的照片请求会先暂存在 Netlify Blobs（异步后台函数入参上限约 256 KB），后台函数读取后立即删除请求体；报告结果同样只在 Blobs 中等待一次轮询领取，领取后立即删除，任务记录有效期 30 分钟。详细披露见站内“隐私说明”。
- **Vercel 函数打包**：`api/analyze.js` 与 `api/health.js` 是由 `server/entries/*.ts` 经 `pnpm build:api`（`scripts/build-vercel-api.mjs`，`rolldown`）生成的自包含 ESM 文件，构建时会自动重新生成；不要在 `api/*.js` 里直接手改业务逻辑。此前 Vercel 直接编译 `api/*.ts` 会因 `server/*` 扩展名解析失败而出现 `ERR_MODULE_NOT_FOUND`。
- **Netlify 可见性**：Netlify 新项目最初默认 Private，项目需要设为 **Public**（`Project visibility: Public`）才能让未登录访客访问；`netlify.toml` 的构建配置为 `pnpm build`、发布目录 `dist`、Node 22。

如果你选择只部署 Vercel [第 6 节](#6-上线方式-avercel推荐真实-ai-最省事)，API 仍是同步 200 报告；客户端同时兼容“同步 200 报告”和“202 任务 + 轮询”两种返回。

---

## 7. 上线方式 B：GitHub Pages（免费静态网址 + 演示模式）

GitHub Pages **只能托管静态文件**，不能运行 `/api/analyze`，也不能安全地放 AI 密钥。因此：

- 直接按下面步骤发布：网站有完整 HTTPS 网址，可添加到手机主屏幕，但分析页会明确显示 **演示模式**（虚构示例，非真实照片分析）。
- 想让 Pages 页面调用真实 AI：把后端单独部署到 Vercel（第 6 节），再按 7.4 配置跨域。

### 7.1 推送到 GitHub（零基础命令）

1. 在 GitHub 新建一个空仓库（Public 即可），例如 `yuelao-eye-lab`，**不要**勾选自动生成 README。
2. 在项目根目录打开终端，执行（把 `<你的用户名>` 换成自己的 GitHub 用户名）：

```powershell
git init
git add .
git commit -m "feat: 月老鳌烨颜值研究所 MVP"
git branch -M main
git remote add origin https://github.com/<你的用户名>/yuelao-eye-lab.git
git push -u origin main
```

首次推送会要求登录 GitHub（浏览器授权或 Personal Access Token）。如果本机已装 GitHub CLI，也可以 `gh auth login` 后再推送。

### 7.2 打开 GitHub Pages

在仓库网页中：

1. **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**（不要选 “Deploy from a branch”）。
2. 打开 **Actions** 标签，等待 `Deploy static site to GitHub Pages` 运行完成（首次通常 1–3 分钟）。
3. 部署完成后得到网址：`https://<你的用户名>.github.io/yuelao-eye-lab/`。
4. 每次推送到 `main` 都会自动重新构建和发布；也可在 Actions 页面手动 **Run workflow**。

> 本项目使用 **HashRouter** 与 `base: './'`，所以 Pages 子路径刷新不会 404：地址形如 `https://…/yuelao-eye-lab/#/upload`。这是有意的兼容设计。

### 7.3 无后端时的行为

- 首页、上传、可选资料、预览、删除、示例报告、示例提升方案、示例颜值实验室（示例插画、五官放大镜、氛围联想、轻吐槽、一键美颜、找五官）全部可用；示例实验室不会读取或分析你上传的照片。
- `/api/health` 请求失败，前端回退到本机演示模式，模式卡片显示“演示模式 · 未检测到分析接口（纯静态托管时属正常）”。
- **照片不会发送给任何 AI 或外部服务**；即使你上传了真实照片，演示报告也是固定的虚构示例并全程标注。
- PWA、主屏幕图标、离线应用外壳可用（可离线浏览页面与内置虚构示例；V2 实验室的示例插画与 Canvas 工具也属于静态外壳）；真实分析需要网络与后端。

### 7.4 让 GitHub Pages 使用真实 AI（可选）

1. 先按第 6 节把同一仓库部署到 Vercel，配置好 `AI_API_KEY`，记下 Vercel 域名，例如 `https://yuelao-eye.vercel.app`。
2. 在 Vercel 项目 **Settings → Environment Variables** 增加（或修改后 Redeploy）：
   - `ALLOWED_ORIGINS` = `https://<你的用户名>.github.io`（**只写 origin，不带仓库路径、不带结尾斜杠**；多个用英文逗号分隔）
3. 在 GitHub 仓库 **Settings → Secrets and variables → Actions → Variables → New repository variable**：
   - 名称：`VITE_API_BASE_URL`
   - 值：`https://yuelao-eye.vercel.app`（不要带 `/api`）
4. 回到 GitHub **Actions**，重新运行 `Deploy static site to GitHub Pages`，或随便推送一次触发构建。
5. 打开 Pages 网址，模式卡片应显示“真实 AI 分析已连接”，并显示后端配置的模型名。

> 如果 Pages 页面显示“未检测到分析接口”，请检查：`VITE_API_BASE_URL` 是否设置在该仓库的 **Variables**（不是 Secrets 里无 `VITE_` 前缀的名字）；Actions 构建是否重新跑过；Vercel 的 `ALLOWED_ORIGINS` 是否与 Pages 的 origin 完全一致。

---

## 8. 添加到手机主屏幕

部署到任意 HTTPS 网址后（Vercel 或 GitHub Pages 都可以）：

- **iPhone / iPad（Safari）**：打开网址 → 底部 **分享** 按钮 → **添加到主屏幕** → 添加。
- **Android（Chrome）**：打开网址 → 右上角 **⋮** → **安装应用** 或 **添加到主屏幕**。
- 桌面 Chrome / Edge 也可在地址栏的安装图标中安装为应用。

已配置：`manifest.webmanifest`（名称、图标 192/512、maskable、standalone、快捷方式）、`apple-touch-icon`、主题色、iOS 状态栏元信息、service worker。

- Service worker（缓存名 `yuelao-eye-shell-v4`）在首次访问后**预缓存完整静态应用外壳**（HTML、带哈希的 JS/CSS、按需加载的 LabPage chunk、示例插画、字体、图标），**明确跳过 `/api/` 请求**，不会缓存照片或报告。
- 离线时可以打开已缓存的页面与内置虚构示例；不能提交新的分析。真实报告只存在当前标签页的 `sessionStorage`，若刷新前没有网络，无法重新分析。上线后请访问 HTTPS 网址再添加到主屏幕。

---

## 9. 隐私与安全设计

| 数据 | 处理方式 |
| --- | --- |
| 原始照片 | 只在浏览器内存中读取；**不上传原始文件**。先在本机重编码为 JPEG 并压缩 |
| 压缩后的照片 | 真实模式通过 HTTPS 发到本站 `/api/analyze`，服务端内存中校验后转发给配置的 AI 模型提供商；**本站代码不写入数据库、文件或日志，不用于训练** |
| 演示模式照片 | 完全不发送给 AI；仅在本机显示预览，并在 1.5 秒后释放 |
| 真实分析后的预览 | 成功后仍只在当前标签页内存（object URL）中保留，供五官放大镜与一键上镜使用；不写 `sessionStorage` / `localStorage` / IndexedDB，刷新、关闭、新分析成功或清除即释放 |
| 五官定位框 / 区域评分 / 氛围联想 / 幽默 | 都是报告的一部分，只有文字和数值（近似归一化框），不含照片像素；随报告仅存当前标签页 `sessionStorage`。氛围联想不是人脸识别，不调用人脸识别服务，也不做生物特征比对 |
| 一键美颜 / 局部放大 | 完全在浏览器 Canvas 内从内存预览生成临时 JPEG data URL；不上传，不写入持久化存储；下载按钮只保存到用户本机 |
| 可选资料（性别 / 年龄段 / 身高 / 侧重点） | 只随本次请求发送，用于调整分析措辞与建议；不要求真实姓名、联系方式或账号 |
| 报告 | 仅存于当前标签页 `sessionStorage`（schemaVersion 2），不含照片或 data URL；关闭标签页或点击“清除本机数据”即删除；服务端不保留 |
| API 密钥 | 仅服务端环境变量；不打包进前端；`/api/health` 不返回密钥、接口地址或环境内容 |
| PWA 缓存 | 仅静态资源；`/api/*` 和非 GET 请求不缓存 |
| 访问日志 | Vercel / GitHub Pages 等托管平台可能按自身政策记录常规访问元数据（IP、时间、路径、UA）；本站代码不主动记录照片内容 |

其他保护：

- 上传与提交前必须勾选“已满 18 周岁并已获授权”；服务端用 Zod 强制校验 `adultConfirmed === true`。
- 提示词要求明显未成年人 / 非人像 / 多人 / 画面不可用（MINOR / NOT_PORTRAIT / MULTIPLE_PEOPLE / LOW_VISIBILITY）时拒绝评分。
- 提示词禁止诊断疾病、猜测身份 / 健康 / 族裔、羞辱性措辞，以及推荐不必要的整容或侵入性医美；V2 提示词明确规定幽默只可调侃照片、光线、造型与拍摄方式，**不得拿五官形状、脸型、肤色、身材或身份开恶意玩笑**，禁止“丑 / 缺陷 / 畸形”等措辞和身体羞辱。
- 氛围联想在提示词与界面双重标注为“主观氛围联想 / 仅供娱乐，不是人脸识别、身份判断或真实相似度”；指数不是概率，界面不会写成“真实相似度 60%”。区域评分限定 0–10，框只用于界面放大交互并提示可能偏差与可见性限制。
- 请求体大小限制、Zod 白名单校验、`no-store` 响应、同源 CORS 默认、`ALLOWED_ORIGINS` 白名单、`RATE_LIMIT_MAX` 单实例 IP 限流（仅对真实模式调用计数；演示模式不调用模型、不限流）。
- 报告、行动方案与颜值实验室均提供两步确认的清除按钮；上传页删除照片即释放该图片的 object URL。`clearAllClientData()` 会一起清除 v2 报告、待分析任务与实验室内存预览。

**边界与提醒**

- 单实例内存限流在 Serverless 多实例部署下不是全局限流。公开运营前建议在网关 / 分布式存储增加配额、滥用防护与监控，并按需替换为你自己的认证或验证码层。
- 第三方模型服务商的数据处理、日志保留、是否用于训练由你选择的提供商决定；请自行审查其条款与区域合规要求，优先选择支持零保留 / 不训练的 API 配置。
- 正式公开前请补充运营主体信息、联系方式、适用法律要求的隐私政策条款与备案评估。本 README 与站内说明是工程与产品实践说明，不构成法律意见。
- 本站仅面向成年人；不为未满 18 周岁人群提供外貌评分。

---

## 10. 评估体系与局限

### 10.1 评分

- 采用 100 分制，八项满分分别为 20 / 20 / 15 / 10 / 10 / 10 / 10 / 5；**总分 = 八项直接相加**，无隐藏加权。
- 每个维度使用百分比锚点（80%–100% 突出、70%–79% 较强、60%–69% 中上、50%–59% 中等、40%–49% 中下、0%–39% 偏弱）校准，但 AI 分数仍会随模型与照片条件波动。
- “原生颜值评价”只是从当前照片可见结构推测的底子估计，不能看穿滤镜、美颜、角度或真实素颜。
- 评分可信度会明确写“较高 / 中等 / 较低”并解释原因；缺侧面、发际线遮挡、光线平、低分辨率等都会降低可信度。

### 10.2 现实定位映射（由服务端固定计算）

| 综合分 | 段位 | 100 名同龄人中估计排名区间 | 班级 / 校草门槛 |
| --- | --- | --- | --- |
| 88–100 | S 出挑 · 强辨识度 | 3–8 | 班草具备（≥88）；校草有潜力（83–89.9） |
| 80–87.9 | A+ 亮眼 · 高竞争力 | 8–17 | 班草有潜力（80–87.9） |
| 73–79.9 | A 清俊 · 明显中上 | 17–29 | 校草暂不具备（<83） |
| 65–72.9 | B+ 舒朗 · 耐看中上 | 29–43 | — |
| 56–64.9 | B 端正 · 中等偏上 | 43–58 | — |
| 47–55.9 | C+ 自然 · 中等呈现 | 58–73 | — |
| 36–46.9 | C 朴素 · 呈现待优化 | 73–88 | — |
| 0–35.9 | D 起点 · 系统打磨空间大 | 88–97 | — |

- 校草：综合分 ≥ 90 具备；83–89.9 有潜力；< 83 暂不具备。班草：≥ 88 具备；80–87.9 有潜力；< 80 暂不具备。
- 班级名次按 40 人估算，将 100 人排名区间按比例换算，例如 29–43 → 约 12–17 名。它不是你们班级或学校的实测。
- **全部是 AI 主观审美估计与区间化表达，不是真实统计排名、科学测量、医疗诊断或官方称号。**“班草 / 校草”仅作通俗社交代称，不限定性别，不代表身高、才华、性格等其它维度的竞争力。
- 排名没有把性别或其他受保护特征纳入计算；资料中的性别 / 年龄段只用于措辞与建议语境。

### 10.3 我们明确不做的事

不声称官方背书；不诊断疾病、不猜测身份 / 健康 / 族裔 / 性取向 / 私生活；不把正常、自然或多元的面部特征描述为缺陷；不进行外貌羞辱；不推荐不必要的整容、注射、填充、削骨等侵入性项目；不根据单张照片臆测看不见的侧面、身高、声音或动态气场；不把照片用于训练；不把虚构演示数据伪装成真实结果。

V2 实验室的额外边界：

- **五官区域评分不是客观体检**：每张照片的 6 个区域 0–10 分只是对当前可见呈现的主观审美估计；框是模型/示例给出的近似外接框，不调用人脸关键点检测或识别服务，可能偏移，界面会同时显示可见性（清晰 / 角度有限 / 仅作参考）。
- **氛围联想不是人脸识别**：3 条氛围联想是风格、神态与造型的主观文字联想，指数只是娱乐性的“氛围指数”（25–88 的整数），不是概率、百分比相似度、生物识别或真实撞脸；展示名字不代表本人、角色或版权方认可，也不用于建立人脸档案。
- **幽默有硬边界**：我们不会实现“长得丑 / 有缺陷就讽刺五官”或拿身体特征当笑柄的审丑羞辱。可以调侃的只有照片、光线、角度、滤镜、发型、穿搭、表情和拍摄方式；提示词与界面都明确说明这一点，示例文案也只拿“平光 + 近拍”等呈现因素开涮。
- **一键美颜不是换脸或五官改造**：它只在浏览器 Canvas 中调整曝光、对比、饱和度、色温与极轻微的柔化，不缩放眼睛、不缩小鼻翼、不削骨、不生成补脸；输出只是照片滤镜效果，不承诺现实颜值改变。
- **找五官不是 AI 判定**：五类手绘线稿的匹配是用户主动选择的自我对照游戏，不读取照片、不做人脸识别或身份推断；选择只存在当前页面组件状态中。

---

## 11. 项目结构

```text
.
├─ src/
│  ├─ pages/            首页、上传、分析中、报告、行动方案、颜值实验室 LabPage、评估体系、隐私、404
│  ├─ components/       Header/Footer、仪表盘、评分卡、AdviceCard、DemoBanner；lab/ 五官放大镜、氛围联想、轻吐槽、一键美颜、五官图鉴
│  ├─ lib/              API 客户端、图像压缩、job 内存存储、report-media 内存预览、lab-image Canvas 裁切/调色、报告 sessionStorage、格式化
│  └─ shared/           类型、八维规格、face-features 六区域常量、排名映射、演示报告、AI raw Zod schema、限制常量
├─ server/
│  ├─ analyze.ts        无状态分析主流程（真实 / demo / 错误 / 最多两次重试）
│  ├─ ai-provider.ts    OpenAI 兼容 Chat Completions 多模态调用与错误映射
│  ├─ prompt.ts         独立体系声明、评分锚点、边界与输出结构提示词
│  ├─ report-builder.ts 服务端计算总分、顺序与定位
│  ├─ node-handler.ts   Node HTTP 处理（Vercel Functions 与 Vite 本地适配共用）
│  ├─ cors.ts / rate-limit.ts / health.ts / request-schema.ts
│  └─ vite-plugin-api.ts
├─ api/                 Vercel Serverless Functions：analyze.ts、health.ts
├─ public/              PWA manifest、service worker、图标、社交封面、示例插画 sample-portrait.svg、robots.txt
├─ tests/               Vitest：ranking / demo / analyze / http / rate-limit（含 V2 字段与逐张覆盖校验）
├─ e2e/                 Playwright：桌面流程、真实模式失败不回退、V2 实验室（示例 + 真实内存照片）、手机响应式
├─ tools/               图标与社交封面生成脚本、视觉 QA 截图脚本
├─ docs/screenshots/    已验证界面截图
├─ .github/workflows/deploy-pages.yml
├─ .env.example  vercel.json  package.json  vite.config.ts  tailwind.config.ts
└─ README.md
```

技术栈：React 19 + TypeScript 5.7 + Tailwind CSS 3.4 + Recharts 3 + React Router 6（HashRouter）+ Vite 8；服务端为 Vercel Node Functions（也可在本地由 Vite 中间件承载）。没有数据库、没有账号系统、没有广告/统计 SDK。

---

## 12. 测试与验证

在本次交付环境中已执行并通过：

```text
pnpm typecheck      # TypeScript 0 errors
pnpm test           # 5 files, 51 tests passed
pnpm test:e2e       # 8 tests passed（desktop 5 + mobile 3）
pnpm build          # production build → dist/
```

自动化覆盖重点：

- 排名边界、段位与班级 / 校草阈值、总分 = 八项之和、八维与七类建议完整性、演示报告明确标记。
- V2 数据结构：演示报告六区域评分 / 归一化框 / 可见性、三条氛围联想同时含明星与动漫、幽默 2–4 句且不含贬损词；真实模式的 `photoAnalyses` 按图片顺序规范化、逐张覆盖校验与失败重试、最终失败不回退演示、提示词安全边界。
- 真实模式：鉴权头、模型名、多模态图片负载、可选资料注入、JSON mode 开关、拒答、结构非法自动重试、多次仍非法不回退演示、401、429、5xx、网络错误、超时、空响应。
- HTTP：健康检查不泄露密钥、同源 / 白名单 CORS、预检、405 / 415 / 400 校验、照片总大小限制、真实模式失败不回退、限流与 `Retry-After`。
- E2E：桌面端完整演示流程（上传 / 预览 / 删除 / 不填可选资料提交 / 8 维卡 / 7 类建议 / 筛选 / 两步清除）；真实模式 502 显示错误页并可返回修改照片、不出现演示横幅；真实报告丢失说明；V2 实验室（从报告 CTA 进入，点鼻子 hotspot 后出现 data:image 放大图与 6.5 分注解，四背景切换，三条氛围联想，四句轻吐槽，五官图鉴选择，一键美颜后生成 JPEG 并可下载，刷新后预览释放、文字报告仍可读且 sessionStorage 无图片）；真实模式上传后实验室显示用户自己照片；手机端实验室、菜单、上传、报告、行动方案、360px 窄屏、评估体系与隐私页无横向溢出。
- 视觉走查：1440×1000、390×844、412×915 视口完成桌面与手机截图检查；V2 实验室的桌面与手机完整截图见 [`docs/screenshots/`](docs/screenshots/)。
- PWA 生产冒烟：构建后的静态站点注册 service worker（v4）并缓存完整外壳（含 LabPage chunk、示例插画）；Playwright 将网络设为离线后，仍能打开虚构示例报告（8 张维度卡）、示例行动方案（7 张建议卡）与示例实验室；缓存中没有任何 `/api/` 响应。

**真实 AI 实调记录（2026-12-26）**：通过公开的 Netlify 入口，用一张 NASA 公有领域真实肖像（非插画）成功完成智谱 `glm-4.6v-flash` 分析。第一次 API 级任务返回 68.5 分报告（8 维、7 类建议、1 张照片 × 6 个五官区域、3 条氛围联想、2 句轻吐槽）；随后 Playwright 浏览器端到端从上传、勾选授权、提交、异步轮询到报告页全部走通，返回 71.5 分、8 张维度卡，页面无控制台错误。真实免费模型在高峰时段可能 429，已加入最多两次自动重试（带纠正提示）、`glm-4.1v-thinking-flash` 备用模型降级与 `jsonrepair` 语法修复；最终仍可能因为上游限流而让某次尝试失败，这时页面如实显示错误并可重试。

**仍未能实测的部分**：真实手机上的“添加到主屏幕”安装界面（当前仅做了桌面 Chromium 无头与移动视口走查）；不同地区网络环境对 `*.netlify.app` 的访问差异；智谱免费模型在高峰期的成功率与等待时间（官方政策可能变化）。

---

## 13. 常见问题排查

| 现象 | 可能原因与处理 |
| --- | --- |
| 部署后一直显示“演示模式” | 没有配置 `AI_API_KEY`；Vercel 填了变量但没有 Redeploy；修改 `.env.local` 后没重启 `pnpm dev`；GitHub Pages 纯静态没有后端 |
| 上传页显示“真实 AI”，提交后报鉴权失败 | 服务端 `AI_API_KEY` 错误、过期或没有该模型权限；查看 Vercel Function 日志（不要公开分享日志中的敏感信息） |
| 报“AI 服务拒绝了本次请求” | 模型名不支持图像输入、接口地址错误，或服务商不接受 `response_format`。先确认模型支持视觉；尝试 `AI_JSON_MODE=false` |
| 报超时 | 模型太慢或网络不稳。当前 `AI_PROVIDER_TIMEOUT_MS` 默认 240 秒、Vercel 分析函数 `maxDuration: 300`；免费模型可能繁忙，可稍后重试或换更快的模型。若在 Netlify 入口约 2–3 分钟仍无结果，先看任务有没有创建（`POST /api/analyze` 返回 202）以及 Vercel Runtime Logs |
| 任务返回 `AI_RATE_LIMITED` / “模型当前访问量过大” | 智谱免费视觉模型高峰期限流。当前在 `glm-4.6v-flash` 限流时会自动尝试 `glm-4.1v-thinking-flash`；仍失败则按提示稍后重试。频繁 429 时请等待一两分钟、检查免费额度，或改用付费模型 |
| 报“报告结构不完整” | 模型未按 schema 返回且自动重试仍失败。可换更稳定的多模态模型；结构校验与报错是刻意设计，不会用假数据兜底。当前最多自动重试两次，`jsonrepair` 会先修复小语法瑕疵 |
| GitHub Pages 前端调后端出现 CORS 错误 | Vercel 的 `ALLOWED_ORIGINS` 必须写 Pages 的**完整 origin**（`https://<用户名>.github.io`），不能带仓库路径或斜杠；`VITE_API_BASE_URL` 指向 Vercel 根域名；重新部署/重跑构建 |
| 上传 HEIC 照片失败 | 浏览器端只支持 JPG / PNG / WEBP；iPhone 可在相册导出 JPG，或截图后上传。建议始终提供自然光、无滤镜、无美颜的单人照 |
| 照片太多或太大 | 最多 4 张，单张原图 ≤ 15 MB；系统会自动压缩并限制总上传体积，仍超限时请减少张数或降低像素 |
| 刷新实验室后，五官放大镜 / 一键美颜提示照片不在内存 | 真实分析的照片预览只保留在当前标签页内存中，刷新是为了隐私而释放；重新上传照片完成分析即可。氛围联想、轻吐槽与找五官不需要照片，仍可查看；`#/report/demo/lab` 的示例插画始终可体验完整交互 |
| 氛围联想旁边的百分比是真实相似度吗？ | 不是。它是 25–88 的主观“氛围联想指数”，用于娱乐性的风格联想，不是概率、不是真实撞脸、也不是人脸识别或生物特征比对 |
| 手机端刷新报告后不见了 | 真实报告只保留当前标签页的 `sessionStorage`，是隐私设计；关闭 / 刷新后需要重新上传分析。虚构示例可随时通过 `#/report/demo` 查看 |
| 电脑上页面正常，手机菜单打不开 | 本站为客户端应用，请确认已启用 JavaScript，且通过 HTTPS 访问；GitHub Pages / Vercel 均默认 HTTPS |
| 手机上无法安装 PWA | 必须通过 HTTPS 访问；iOS 用 Safari 的分享菜单，Android 用 Chrome 菜单。无痕模式可能不显示安装入口 |

---

## 14. 授权、致谢与最终声明

- 代码与原创视觉设计为本项目定制实现。字体通过 `@fontsource` 打包：Manrope、Cormorant Garamond、JetBrains Mono；图标来自 `lucide-react`。如需再分发，请遵循相应第三方开源许可。
- 产品名“月老鳌烨颜值研究所”是用户指定的项目名称。**本站是一套独立设计的审美评价体系，不是月老鳌烨官方算法、评分标准或官方产品，也未获得其背书。** 请勿在正式上线时宣传为“官方”。
- 审美标准并非单一真理。报告提供的是一种有依据的参考：希望它让你更清楚“当前照片呈现了什么、可以改变什么”，而不是更讨厌自己。
- 照片与评分不是人的价值，也不应成为欺凌、歧视或对他人进行外貌羞辱的工具。请负责任地使用。

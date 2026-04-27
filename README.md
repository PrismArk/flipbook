# FlipBook

> AI 驱动的可视化网页生成器：输入文字 → AI 生成 HTML → GrapesJS 拖拽编辑 → 一键预览 / 导出

详细计划见 [PLAN.md](./PLAN.md)。

## 功能

- 🤖 **自然语言生成网页**：输入中文描述，AI（默认 DeepSeek，兼容任何 OpenAI 协议供应商）自动生成完整 HTML + CSS
- 🎨 **可视化拖拽编辑**：基于 GrapesJS，支持拖拽、组件嵌套、样式编辑
- 📱 **响应式预览**：编辑器顶栏一键切换 桌面 / 平板 / 手机 视图
- 🧱 **自定义区块库**：预设 Hero、三列卡片、Footer、通用分块，可直接拖入画布
- 💾 **本地持久化**：SQLite 存储所有页面，支持二次编辑（完整恢复 GrapesJS 工程）
- 🔗 **预览链接**：`/preview/:id` 直接访问成品页面
- 📥 **导出 HTML**：一键下载独立的 `.html` 文件，可离线/上传到任意静态托管
- 🛡️ **安全限流**：单 IP 频率 / 单 IP 每日 / 全局每日 / 并发数四层防护，避免 API 额度被刷爆

## 快速开始

### 1. 环境要求
- Node.js 18+
- pnpm（若无：`npm i -g pnpm`）
- Windows 首次安装 `better-sqlite3` 需要 VS Build Tools（绝大多数环境能自动下载预编译二进制）

### 2. 安装依赖
```bash
pnpm install
```

### 3. 配置环境变量
```powershell
# Windows PowerShell
Copy-Item .env.example .env
# 编辑 .env，至少填入 LLM_API_KEY
```

关键变量：
```
LLM_API_KEY=sk-xxxxx                       # OpenAI 协议兼容的 API Key
LLM_BASE_URL=https://api.deepseek.com/v1   # DeepSeek / NVIDIA NIM / OpenAI 任选
LLM_MODEL=deepseek-v4-pro                  # 模型名称（示例：deepseek-chat / deepseek-v4-pro）
AI_TIMEOUT_MS=1800000                      # 默认 30 分钟，DeepSeek 慢响应场景；快模型可调小
```

### 4. 启动开发环境
```bash
# 同时启动前后端（推荐）
pnpm dev

# 或分别启动
pnpm dev:server   # http://localhost:3001
pnpm dev:client   # http://localhost:5173
```

浏览器打开 **http://localhost:5173**，看到"后端已连通"绿色标签即表示正常。

## 使用流程

1. **首页**输入页面描述 → 点 "✨ AI 生成" → 浏览预览
2. 满意后点 **"保存并进入编辑器 →"** → 自动跳转编辑器
3. 编辑器中可：
   - 左侧拖拽自定义区块到画布
   - 点击画布元素修改文字 / 样式
   - 顶栏切换 桌面 / 平板 / 手机 预览
   - **保存**：持久化到数据库
   - **预览**：新标签页打开成品页面（`/preview/:id`）
   - **导出**：下载独立 HTML 文件
4. 返回首页可查看/编辑/预览/导出/删除所有已保存页面

## 目录结构
```
filpbook/
├── client/              # React + Vite 前端
│   └── src/
│       ├── api/         # 后端接口封装
│       ├── blocks/      # GrapesJS 自定义区块
│       ├── components/  # 通用组件（GrapesEditor, HtmlPreview）
│       └── pages/       # Home / Editor
├── server/              # Koa + SQLite 后端
│   └── src/
│       ├── routes/      # generate / pages / preview
│       ├── services/    # aiClient / rateLimiter / htmlBuilder / ...
│       ├── db/          # SQLite 初始化 + schema
│       └── config/
├── data/                # SQLite 数据库文件（自动生成，gitignore）
└── PLAN.md              # 完整项目规划
```

## HTTP API 一览

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | `/api/generate` | AI 生成 HTML/CSS（受限流保护） |
| GET  | `/api/pages` | 页面列表 |
| GET  | `/api/pages/:id` | 页面详情（含 gjsData） |
| POST | `/api/pages` | 新建页面 |
| PUT  | `/api/pages/:id` | 更新页面 |
| DELETE | `/api/pages/:id` | 删除页面 |
| GET  | `/api/pages/:id/export` | 下载独立 HTML 文件 |
| GET  | `/preview/:id` | 公开访问成品页面 |
| GET  | `/api/health` | 健康检查 |
| GET  | `/api/rate-limit/stats` | 限流器运行时状态（调试） |

## 开发阶段

- [x] 🟦 阶段一：基础骨架（前后端打通 + 健康检查）
- [x] 🟩 阶段二：AI 生成 HTML（含限流/超时/重试）
- [x] 🟨 阶段三：GrapesJS 编辑器 + 页面持久化
- [x] 🟧 阶段四：导出 HTML + 预览链接

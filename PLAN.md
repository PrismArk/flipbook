# FlipBook —— AI 驱动的可视化网页生成器

> 输入文字描述 → AI 自动生成 HTML → GrapesJS 可视化拖拽编辑 → 导出 / 预览

---

## 1. 项目概述

### 1.1 核心功能
用户用自然语言描述想要的页面（例如："做一个科技风的产品落地页，顶部导航、中间banner、下方三列卡片"），
系统调用 **NVIDIA NIM - qwen2.5-coder-32b-instruct** 生成完整的 HTML + CSS，
加载到 **GrapesJS** 编辑器中供用户**拖拽、调整位置、修改样式**，
最终可**导出 HTML 文件**或**生成预览链接**直接访问。

### 1.2 用户流程
```
┌──────────────┐   ┌──────────────┐   ┌──────────────┐   ┌──────────────┐
│  1. 输入描述  │ → │  2. AI 生成   │ → │ 3. 拖拽编辑   │ → │ 4. 保存/导出  │
│  (Prompt)    │   │  HTML/CSS    │   │ (GrapesJS)   │   │ 预览/下载     │
└──────────────┘   └──────────────┘   └──────────────┘   └──────────────┘
```

---

## 2. 技术栈

| 层 | 技术 | 版本/说明 |
|---|---|---|
| 前端框架 | React | 18 |
| 前端构建 | Vite | 5+ |
| 前端语言 | TypeScript | 5+ |
| UI 组件库 | Ant Design | 5.x |
| 可视化编辑器 | GrapesJS | 0.21+ |
| 后端框架 | Koa | 2.x |
| 后端语言 | TypeScript | 5+ |
| 数据库 | SQLite (better-sqlite3) | 零配置，文件型 |
| AI 服务 | NVIDIA NIM API | qwen/qwen2.5-coder-32b-instruct |
| 包管理 | pnpm | (若无则 npm) |
| Node.js | 18+ | LTS |

---

## 3. 目录结构

```
d:\mywork\filpbook\
├── PLAN.md                     # 本文档
├── README.md                   # 运行/使用说明
├── package.json                # 根 package，pnpm workspace
├── pnpm-workspace.yaml         # workspace 配置
├── .gitignore
├── .env.example                # 环境变量示例（NVIDIA_API_KEY 等）
│
├── client/                     # React 前端
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── index.html
│   └── src/
│       ├── main.tsx
│       ├── App.tsx
│       ├── api/                # 后端接口封装
│       │   └── index.ts
│       ├── pages/
│       │   ├── Home.tsx        # 首页：输入Prompt + 页面列表
│       │   └── Editor.tsx      # 编辑器页：GrapesJS
│       ├── components/
│       │   ├── PromptPanel.tsx # 左侧输入面板
│       │   └── GrapesEditor.tsx# GrapesJS 封装组件
│       ├── blocks/             # GrapesJS 自定义区块
│       │   ├── hero.ts
│       │   ├── card.ts
│       │   ├── footer.ts
│       │   └── index.ts
│       └── styles/
│
├── server/                     # Koa 后端
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── index.ts            # 入口
│       ├── app.ts              # Koa 应用初始化
│       ├── routes/
│       │   ├── index.ts
│       │   ├── generate.ts     # POST /api/generate
│       │   ├── pages.ts        # CRUD /api/pages
│       │   └── preview.ts      # GET  /preview/:id
│       ├── services/
│       │   ├── aiService.ts    # 调用 NVIDIA NIM
│       │   └── pageService.ts  # 页面存取逻辑
│       ├── db/
│       │   ├── index.ts        # SQLite 初始化
│       │   └── schema.sql
│       ├── middlewares/
│       │   └── errorHandler.ts
│       └── config/
│           └── index.ts        # 读取 .env
│
└── data/                       # SQLite 数据文件（.gitignore）
    └── flipbook.db
```

---

## 4. 功能清单（已确认）

| # | 功能 | 状态 |
|---|---|---|
| 1 | 自然语言描述 → AI 生成 HTML | ✅ |
| 2 | GrapesJS 加载生成结果进行拖拽编辑 | ✅ |
| 3 | 页面保存到 SQLite | ✅ |
| 4 | 页面列表查看 / 二次编辑 | ✅ |
| 5 | 导出 HTML 文件下载 | ✅ |
| 6 | 一键预览链接 `/preview/:id` | ✅ |
| 7 | 响应式预览切换（桌面/平板/手机） | ✅ |
| 8 | 自定义区块库（Hero / 卡片 / Footer 等） | ✅ |
| - | 图片上传 | ❌ 不做 |
| - | AI 流式输出（打字机） | ❌ 不做 |
| - | 账号登录 / 多用户 | ❌ 不做 |
| - | 版本历史 | ❌ 不做 |

---

## 5. 数据库设计（SQLite）

单表即可满足需求：

```sql
CREATE TABLE IF NOT EXISTS pages (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  title      TEXT    NOT NULL DEFAULT '未命名页面',
  prompt     TEXT,                              -- 用户最初输入的描述
  html       TEXT    NOT NULL DEFAULT '',       -- GrapesJS 导出的 HTML
  css        TEXT    NOT NULL DEFAULT '',       -- GrapesJS 导出的 CSS
  gjs_data   TEXT,                              -- GrapesJS 完整工程数据(JSON, 用于二次编辑)
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

---

## 6. API 设计

| 方法 | 路径 | 说明 | 请求体 / 响应 |
|---|---|---|---|
| POST | `/api/generate` | AI 生成 HTML | `{ prompt: string }` → `{ html: string, css: string }` |
| GET  | `/api/pages` | 页面列表 | → `{ list: Page[] }` |
| GET  | `/api/pages/:id` | 页面详情（含 gjs_data） | → `Page` |
| POST | `/api/pages` | 新建页面 | `{ title, prompt, html, css, gjs_data }` → `{ id }` |
| PUT  | `/api/pages/:id` | 更新页面 | 同上 → `{ ok: true }` |
| DELETE | `/api/pages/:id` | 删除页面 | → `{ ok: true }` |
| GET  | `/api/pages/:id/export` | 导出完整 HTML 文件下载 | → `text/html` (attachment) |
| GET  | `/preview/:id` | 直接访问成品页面（非 API） | → 完整可访问的 HTML |

### AI 生成逻辑（`/api/generate`）
- 接收用户 `prompt`
- 组装 System Prompt：要求模型只输出**一个完整的 HTML 文档**（含 `<style>`，不引用外部资源），便于 GrapesJS 直接加载
- 调用 NVIDIA NIM：`https://integrate.api.nvidia.com/v1/chat/completions`，模型 `qwen/qwen2.5-coder-32b-instruct`
- 从返回文本中提取 HTML / CSS（去除 markdown 代码块包裹等）
- 返回给前端

---

## 7. 前端页面设计

### 7.1 Home 首页 `/`
```
┌─────────────────────────────────────────────────┐
│  FlipBook  [+ 新建页面]                          │
├─────────────────────────────────────────────────┤
│  ┌──────────────────────────────────────────┐  │
│  │ 描述你想要的页面...                       │  │
│  │                                          │  │
│  │                              [AI 生成]   │  │
│  └──────────────────────────────────────────┘  │
│                                                 │
│  最近页面：                                      │
│  ┌──────┐ ┌──────┐ ┌──────┐                    │
│  │ 页面1 │ │ 页面2 │ │ 页面3 │                    │
│  │ 编辑  │ │ 预览  │ │ 删除  │                    │
│  └──────┘ └──────┘ └──────┘                    │
└─────────────────────────────────────────────────┘
```

### 7.2 Editor 编辑器页 `/editor/:id`
```
┌─────────────────────────────────────────────────────────┐
│ ← 返回  页面标题[可编辑]    [桌面|平板|手机] [保存][导出][预览]│
├───────┬─────────────────────────────────────┬───────────┤
│ 区块库 │                                     │  属性面板  │
│       │                                     │           │
│ Hero  │         GrapesJS 画布               │ 样式 布局  │
│ 卡片  │       (拖拽编辑区域)                 │ 字体 颜色  │
│ Footer│                                     │           │
│ ...   │                                     │           │
└───────┴─────────────────────────────────────┴───────────┘
```

---

## 8. 关键实现要点

### 8.1 AI 生成的 HTML 如何被 GrapesJS 加载
GrapesJS 支持 `editor.setComponents(htmlString)` 和 `editor.setStyle(cssString)`，
因此后端需要返回**分离的 html 和 css**。从 AI 返回文本中：
1. 去除 ```html```、```` ``` ```` 等代码块包裹
2. 用正则/DOM 解析提取 `<style>` 内容作为 css，剩余 `<body>` 内容作为 html

### 8.2 自定义区块（Blocks）
在 `client/src/blocks/` 中预设几个常用区块，GrapesJS 启动时注册：
- **Hero**：大标题 + 副标题 + 按钮 + 背景色块
- **卡片 Card**：图标 + 标题 + 描述（单卡 / 三列）
- **Footer**：多列链接 + 版权
- **Section**：通用分块容器

### 8.3 预览链接
`GET /preview/:id` 直接由后端拼出完整 HTML 返回：
```html
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>{title}</title><style>{css}</style></head>
<body>{html}</body>
</html>
```

### 8.4 前端代理
Vite 开发时，前端 `5173` → 后端 `3001` 走 Vite proxy，避免 CORS。

---

## 9. 环境变量（`.env`）

```
# 服务端口
PORT=3001

# NVIDIA NIM
NVIDIA_API_KEY=nvapi-xxxxx
NVIDIA_BASE_URL=https://integrate.api.nvidia.com/v1
NVIDIA_MODEL=qwen/qwen2.5-coder-32b-instruct

# SQLite 数据库路径
DB_PATH=./data/flipbook.db
```

---

## 10. 开发阶段规划

分 4 个阶段，每个阶段完成后可独立运行验证。

### 🟦 阶段一：基础骨架
- [ ] 初始化 pnpm workspace
- [ ] `server/` 初始化：Koa + TS + SQLite，跑通 `/api/health`
- [ ] `client/` 初始化：Vite + React + TS + AntD，跑通首页
- [ ] 前后端联调（Vite proxy）

### 🟩 阶段二：AI 生成
- [ ] 后端 `POST /api/generate` 对接 NVIDIA NIM
- [ ] HTML/CSS 提取逻辑
- [ ] 前端首页输入框调用生成接口，展示结果

### 🟨 阶段三：编辑器 + 持久化
- [ ] GrapesJS 集成到 Editor 页
- [ ] 自定义区块库（Hero / Card / Footer / Section）
- [ ] 响应式预览切换
- [ ] `/api/pages` CRUD
- [ ] 新建流程：首页生成 → 保存到库 → 跳编辑器
- [ ] 首页页面列表展示

### 🟧 阶段四：导出与预览
- [ ] `/api/pages/:id/export` 下载 HTML 文件
- [ ] `/preview/:id` 直接预览页面
- [ ] 顶部按钮串起来
- [ ] `README.md` 写清楚本地运行方式

---

## 11. 运行方式（最终版）

```bash
# 1. 安装依赖
pnpm install

# 2. 配置环境变量
cp .env.example .env   # 填入 NVIDIA_API_KEY

# 3. 同时启动前后端
pnpm dev

# 前端: http://localhost:5173
# 后端: http://localhost:3001
```

---

## 12. 风险与注意事项

| 风险 | 应对 |
|---|---|
| AI 返回的 HTML 不合规范（带外链、带 JS）| System Prompt 约束 + 后端清洗（可选） |
| GrapesJS 加载复杂 HTML 丢样式 | 提取并单独 setStyle，必要时降级方案 |
| SQLite Windows 下 better-sqlite3 需编译 | 使用预编译包；若失败改 `sqlite3` 包 |
| NVIDIA NIM 限流/超时 | 后端加超时 + 友好错误提示 |

---

## 13. 代码规范

按用户规则，对 AI 生成的代码添加标识：
- 整文件 AI 生成：文件头添加 `@generated-by AI: edenxpzhang` + `@generated-date`
- 部分 AI 生成：`// === AI Generated Code Start edenxpzhang===` / `End`
- 单行 AI 生成：行尾 `// added by AI: edenxpzhang`

---

## ✅ 请你确认

请 Review 以上计划，特别关注：
1. **目录结构**（第 3 节）是否接受
2. **数据库表设计**（第 5 节）是否够用
3. **API 设计**（第 6 节）有无遗漏
4. **自定义区块库**（第 8.2 节）初期只做 4 个够不够
5. **开发阶段**（第 10 节）顺序是否合理

确认后回复"OK 开始"或提出修改，我就进入阶段一开始写代码。

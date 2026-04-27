# FlipBook

> AI 驱动的可视化网页生成器：输入文字 → 生成 HTML → 拖拽编辑 → 导出/预览

详细计划见 [PLAN.md](./PLAN.md)。

## 快速开始

### 1. 环境要求
- Node.js 18+
- pnpm（`npm i -g pnpm`）
- Windows 构建 `better-sqlite3` 需要 VS Build Tools（如预编译二进制可用则无需）

### 2. 安装依赖
```bash
pnpm install
```

### 3. 配置环境变量
```bash
# Windows PowerShell
Copy-Item .env.example .env
# 然后编辑 .env，填入 NVIDIA_API_KEY
```

### 4. 启动开发环境
```bash
# 同时启动前后端
pnpm dev

# 或者分开启动
pnpm dev:server   # http://localhost:3001
pnpm dev:client   # http://localhost:5173
```

打开 http://localhost:5173 ，看到"后端已连通"绿色标签即表示阶段一正常工作。

## 目录结构
```
filpbook/
├── client/    # React + Vite 前端
├── server/    # Koa + SQLite 后端
├── data/      # SQLite 数据库文件
└── PLAN.md    # 完整项目规划
```

## 开发阶段

- [x] 🟦 阶段一：基础骨架（前后端打通 + 健康检查）
- [ ] 🟩 阶段二：AI 生成 HTML
- [ ] 🟨 阶段三：GrapesJS 编辑器 + 页面持久化
- [ ] 🟧 阶段四：导出 HTML + 预览链接

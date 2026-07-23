# 上分待办

面向游戏视频的 AI 攻略拆解与实践任务工具。支持本地视频与抖音分享链接，自动提取关键帧、调用视觉模型生成攻略，并将任务与进度保存到用户账号。

## 技术栈

- TypeScript、React、Vinext
- PostgreSQL
- 通义千问 `qwen-vl-max`
- TikHub 抖音视频解析

## 本地运行

需要 Node.js 22.13 或更高版本。

```bash
npm ci
npm run db:migrate:sealos
npm run dev
```

默认访问 `http://localhost:3000`。

## 环境变量

复制 `.env.example` 为 `.env.local`，填写：

```env
DATABASE_URL=postgresql://...
DASHSCOPE_API_KEY=...
TIKHUB_API_KEY=...
```

不要提交 `.env.local`、数据库密码、API Key 或 SSH 私钥。

## 构建与生产启动

```bash
npm run build
npm run start -- --host 0.0.0.0 --port 3000
```

Sealos Devbox 使用仓库根目录的 `entrypoint.sh` 启动生产服务，容器端口配置为 `3000`。

## 第一次部署

在 Sealos Devbox 中执行：

```bash
npm ci
npm run db:migrate:sealos
npm run build
```

随后创建 Release 并部署，在应用环境变量中配置 `DATABASE_URL`、`DASHSCOPE_API_KEY`、`TIKHUB_API_KEY`、`NODE_ENV=production` 和 `PORT=3000`。

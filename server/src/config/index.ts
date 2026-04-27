/**
 * @generated-by AI: edenxpzhang
 * @generated-date 2026-04-27
 */
import dotenv from 'dotenv';
import path from 'path';

// 优先加载根目录 .env（monorepo），失败则尝试 server 目录
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config(); // fallback

export const config = {
  port: Number(process.env.PORT) || 3001,

  nvidia: {
    apiKey: process.env.NVIDIA_API_KEY || '',
    baseUrl: process.env.NVIDIA_BASE_URL || 'https://integrate.api.nvidia.com/v1',
    model: process.env.NVIDIA_MODEL || 'qwen/qwen2.5-coder-32b-instruct',
  },

  // DB 路径相对于 server 目录（或绝对路径）
  dbPath: process.env.DB_PATH || '../data/flipbook.db',

  // === AI Generated Code Start edenxpzhang===
  // NVIDIA 请求保护
  ai: {
    timeoutMs: Number(process.env.AI_TIMEOUT_MS) || 60000,
    maxRetries: Number(process.env.AI_MAX_RETRIES) || 2,
    retryBaseDelayMs: Number(process.env.AI_RETRY_BASE_DELAY_MS) || 800,
  },

  // 限流：A 单 IP 频率 / B 单 IP 每日 / C 全局每日 / D 并发
  rateLimit: {
    ipWindowMs: Number(process.env.RATE_LIMIT_IP_WINDOW_MS) || 10_000,
    ipWindowMax: Number(process.env.RATE_LIMIT_IP_MAX) || 1,
    ipDaily: Number(process.env.RATE_LIMIT_IP_DAILY) || 20,
    globalDaily: Number(process.env.RATE_LIMIT_GLOBAL_DAILY) || 200,
    concurrency: Number(process.env.RATE_LIMIT_CONCURRENCY) || 3,
  },
  // === AI Generated Code End edenxpzhang===
};

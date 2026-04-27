/**
 * @generated-by AI: edenxpzhang
 * @generated-date 2026-04-27
 */
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

// === AI Generated Code Start edenxpzhang===
// 依次尝试多个可能的 .env 位置，保证 monorepo 根目录或 server 目录放 .env 都能被加载
const candidates = [
  path.resolve(__dirname, '../../../.env'),   // monorepo 根目录（源码运行时 src/config -> 根）
  path.resolve(__dirname, '../../.env'),      // server/.env（编译后或单 server 场景）
  path.resolve(process.cwd(), '../.env'),     // cwd 回退：当 cwd=server 时找根目录
  path.resolve(process.cwd(), '.env'),        // cwd 下直接找
];
for (const p of candidates) {
  if (fs.existsSync(p)) {
    dotenv.config({ path: p });
  }
}
// === AI Generated Code End edenxpzhang===

/**
 * LLM 供应商解析：
 *  - 新版通用变量 LLM_API_KEY / LLM_BASE_URL / LLM_MODEL 优先
 *  - 为保留向后兼容，若未配置新变量则回退到旧的 NVIDIA_* 变量
 */
const llmApiKey = process.env.LLM_API_KEY || process.env.NVIDIA_API_KEY || '';
const llmBaseUrl =
  process.env.LLM_BASE_URL ||
  process.env.NVIDIA_BASE_URL ||
  'https://integrate.api.nvidia.com/v1';
const llmModel =
  process.env.LLM_MODEL ||
  process.env.NVIDIA_MODEL ||
  'qwen/qwen2.5-coder-32b-instruct';

export const config = {
  port: Number(process.env.PORT) || 3001,

  // OpenAI 兼容的 LLM 供应商（DeepSeek / NVIDIA NIM / OpenAI / 其它中转均可）
  llm: {
    apiKey: llmApiKey,
    baseUrl: llmBaseUrl,
    model: llmModel,
    provider: process.env.LLM_PROVIDER || 'auto',
  },

  // DB 路径相对于 server 目录（或绝对路径）
  dbPath: process.env.DB_PATH || '../data/flipbook.db',

  // AI 请求保护
  ai: {
    // 默认 30 分钟：DeepSeek（尤其 deepseek-v4-pro / 推理型模型）生成慢，避免被前置超时打断
    timeoutMs: Number(process.env.AI_TIMEOUT_MS) || 1_800_000,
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
};

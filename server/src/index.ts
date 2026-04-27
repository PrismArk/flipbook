/**
 * @generated-by AI: edenxpzhang
 * @generated-date 2026-04-27
 */
import { createApp } from './app';
import { config } from './config';
import { cleanupLegacyCodeFences } from './services/maintenance';

const app = createApp();

const server = app.listen(config.port, () => {
  console.log(`[server] FlipBook server running on http://localhost:${config.port}`);
  console.log(`[server] Health check: http://localhost:${config.port}/api/health`);
  // === AI Generated Code Start edenxpzhang===
  // 启动时打印当前 LLM 供应商关键信息（key 用掩码，便于故障排查）
  const k = config.llm.apiKey || '';
  const masked = k ? `${k.slice(0, 6)}...${k.slice(-4)} (len=${k.length})` : '(EMPTY!)';
  console.log(`[llm] baseUrl=${config.llm.baseUrl} model=${config.llm.model} key=${masked}`);

  // 一次性维护：清洗历史 pages 数据中残留的 markdown 围栏（```html / ``` 等）
  try {
    const { scanned, cleaned } = cleanupLegacyCodeFences();
    if (scanned > 0) {
      console.log(`[maintenance] legacy code-fence cleanup: scanned=${scanned} cleaned=${cleaned}`);
    }
  } catch (e: any) {
    console.warn(`[maintenance] legacy code-fence cleanup failed: ${e?.message || e}`);
  }
  // === AI Generated Code End edenxpzhang===
});

// === AI Generated Code Start edenxpzhang===
// 抬高 Node HTTP server 级别的超时：
//   - requestTimeout 默认 300s，会在 AI 长响应（30min）途中切断 TCP
//   - headersTimeout 配合放宽，避免被框架层以 408 拒绝
// 取 AI 超时 + 2 分钟缓冲；0 表示 "不限制"，但这里给一个明确上限更安全
const httpTimeoutMs = config.ai.timeoutMs + 2 * 60_000;
server.requestTimeout = httpTimeoutMs;
server.headersTimeout = httpTimeoutMs;
// 单次 socket 级别兜底（Node 的 setTimeout 用于空闲关闭）
server.setTimeout(httpTimeoutMs);
console.log(`[server] http requestTimeout=${httpTimeoutMs}ms (ai=${config.ai.timeoutMs}ms)`);
// === AI Generated Code End edenxpzhang===

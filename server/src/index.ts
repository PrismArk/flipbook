/**
 * @generated-by AI: edenxpzhang
 * @generated-date 2026-04-27
 */
import { createApp } from './app';
import { config } from './config';

const app = createApp();

app.listen(config.port, () => {
  console.log(`[server] FlipBook server running on http://localhost:${config.port}`);
  console.log(`[server] Health check: http://localhost:${config.port}/api/health`);
  // === AI Generated Code Start edenxpzhang===
  // 启动时打印当前 LLM 供应商关键信息（key 用掩码，便于故障排查）
  const k = config.llm.apiKey || '';
  const masked = k ? `${k.slice(0, 6)}...${k.slice(-4)} (len=${k.length})` : '(EMPTY!)';
  console.log(`[llm] baseUrl=${config.llm.baseUrl} model=${config.llm.model} key=${masked}`);
  // === AI Generated Code End edenxpzhang===
});

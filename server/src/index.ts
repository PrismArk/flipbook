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
});

/**
 * @generated-by AI: edenxpzhang
 * @generated-date 2026-04-27
 */
import Koa from 'koa';
import bodyParser from 'koa-bodyparser';
import cors from '@koa/cors';
import { errorHandler } from './middlewares/errorHandler';
import router from './routes';
import './db'; // 初始化数据库

export function createApp() {
  const app = new Koa();

  app.use(errorHandler);
  app.use(cors());
  app.use(bodyParser({ jsonLimit: '10mb', textLimit: '10mb' }));
  app.use(router.routes());
  app.use(router.allowedMethods());

  return app;
}

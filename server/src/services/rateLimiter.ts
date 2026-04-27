/**
 * @generated-by AI: edenxpzhang
 * @generated-date 2026-04-27
 *
 * 四层内存限流器：
 *   A. 单 IP 时间窗频率（滑动窗口，简化为固定窗口）
 *   B. 单 IP 每日次数
 *   C. 全局每日次数
 *   D. 全局并发数
 *
 * 特性：
 *  - 纯内存，无外部依赖，服务重启即清零
 *  - 自动按"日期键"切换每日计数，无需定时任务
 *  - 周期性清理过期 IP 窗口，防止内存泄漏
 */
import { config } from '../config';

type WindowRecord = { count: number; resetAt: number };
type DailyRecord = { date: string; count: number };

const ipWindow = new Map<string, WindowRecord>();
const ipDaily = new Map<string, DailyRecord>();

let globalDaily: DailyRecord = { date: todayKey(), count: 0 };
let concurrent = 0;

function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

/** 供中间件使用：自定义错误，带 status 和 code */
export class RateLimitError extends Error {
  status = 429;
  code: string;
  retryAfterSec?: number;
  constructor(code: string, message: string, retryAfterSec?: number) {
    super(message);
    this.code = code;
    this.retryAfterSec = retryAfterSec;
  }
}

/**
 * 在真正发起 NVIDIA 请求前调用：做 A/B/C 检查 + 占用 D 并发槽
 * 返回一个 release 回调，必须在请求结束（无论成功失败）后调用以释放并发槽
 */
export function acquire(ip: string): () => void {
  const now = Date.now();
  const day = todayKey();

  // --- D. 并发数 ---
  if (concurrent >= config.rateLimit.concurrency) {
    throw new RateLimitError(
      'CONCURRENCY_LIMIT',
      `服务正忙（并发上限 ${config.rateLimit.concurrency}），请稍后重试`,
      2,
    );
  }

  // --- A. 单 IP 时间窗 ---
  const win = ipWindow.get(ip);
  if (win && win.resetAt > now) {
    if (win.count >= config.rateLimit.ipWindowMax) {
      const retryAfter = Math.ceil((win.resetAt - now) / 1000);
      throw new RateLimitError(
        'IP_RATE_LIMIT',
        `请求过于频繁，请 ${retryAfter}s 后再试`,
        retryAfter,
      );
    }
  }

  // --- B. 单 IP 每日 ---
  const ipD = ipDaily.get(ip);
  const ipDayCount = ipD && ipD.date === day ? ipD.count : 0;
  if (ipDayCount >= config.rateLimit.ipDaily) {
    throw new RateLimitError(
      'IP_DAILY_LIMIT',
      `今日生成次数已达上限（${config.rateLimit.ipDaily} 次），请明天再来`,
    );
  }

  // --- C. 全局每日 ---
  if (globalDaily.date !== day) {
    globalDaily = { date: day, count: 0 };
  }
  if (globalDaily.count >= config.rateLimit.globalDaily) {
    throw new RateLimitError(
      'GLOBAL_DAILY_LIMIT',
      '服务今日 AI 额度已用完，请明天再来',
    );
  }

  // --- 通过所有检查，开始计数 ---
  // A
  if (win && win.resetAt > now) {
    win.count += 1;
  } else {
    ipWindow.set(ip, {
      count: 1,
      resetAt: now + config.rateLimit.ipWindowMs,
    });
  }
  // B
  ipDaily.set(ip, { date: day, count: ipDayCount + 1 });
  // C
  globalDaily.count += 1;
  // D
  concurrent += 1;

  let released = false;
  return function release() {
    if (released) return;
    released = true;
    concurrent = Math.max(0, concurrent - 1);
  };
}

/** 调试/监控用：当前运行时状态快照 */
export function getStats() {
  return {
    concurrent,
    globalDaily,
    trackedIps: ipWindow.size,
    ipDailyEntries: ipDaily.size,
    limits: config.rateLimit,
  };
}

// --- 周期性清理过期的 IP 窗口记录，防止长时间运行后内存膨胀 ---
const CLEANUP_INTERVAL_MS = 60_000;
setInterval(() => {
  const now = Date.now();
  const day = todayKey();
  for (const [ip, w] of ipWindow) {
    if (w.resetAt <= now) ipWindow.delete(ip);
  }
  for (const [ip, d] of ipDaily) {
    if (d.date !== day) ipDaily.delete(ip);
  }
}, CLEANUP_INTERVAL_MS).unref?.();

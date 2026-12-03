import { createCachedTask } from '../common/cache';
import { CACHE_TTL } from '../common/constants';

/**
 * CSRF Token 缓存提供者。
 *
 * HttpClient 在遇到写请求时通过这里拿 Token；真正的获取动作由 service/user 注册，
 * 这样 request 层不依赖 service 层（单向依赖，避免循环 import）。
 */
let fetcher = async () => {
  throw new Error('CSRF fetcher is not registered');
};

/** 4 分钟内复用同一个 Token，并发调用共享同一个 Promise */
const task = createCachedTask(() => fetcher(), CACHE_TTL);

export function registerCSRFFetcher(fn) {
  fetcher = fn;
}

export const getCSRFToken = task;
export const refreshCSRFToken = () => task.invalidate();

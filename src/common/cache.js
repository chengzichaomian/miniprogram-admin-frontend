/**
 * 单飞（single-flight）+ TTL 缓存。
 *
 * 场景：同一时刻页面里多个组件都要「当前用户」「权限」，如果各自发请求会重复打后端。
 * 行为：
 *  - 第一次调用发起请求，TTL 内复用结果；
 *  - 并发调用共享同一个 Promise；
 *  - 请求失败自动失效，下一次调用会重试（等价于 lodash.throttle 的 flush 语义）。
 */
export function createCachedTask(task, ttl) {
  let cached = null;
  let pending = null;

  async function run() {
    if (cached && Date.now() - cached.time < ttl) {
      return cached.value;
    }
    if (!pending) {
      pending = task()
        .then(value => {
          cached = { value, time: Date.now() };
          return value;
        })
        .finally(() => {
          pending = null;
        });
    }
    return pending;
  }

  run.invalidate = () => {
    cached = null;
  };

  return run;
}

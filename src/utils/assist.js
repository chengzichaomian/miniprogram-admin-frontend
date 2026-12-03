import VueCookie from 'vue-cookies';

/**
 * 读取用户语言：优先 u-locale，其次 locale，最后回退默认语言。
 */
export function getLocale(defaultLocale) {
  const candidates = ['u-locale', 'locale'];
  for (const key of candidates) {
    const value = VueCookie.get(key);
    // 历史兼容：某些页面会把 undefined 写成字符串
    if (value && value !== 'undefined') {
      return value;
    }
  }
  return defaultLocale || 'en_US';
}

/**
 * 读取 URL 参数，同时兼容 hash 路由中的查询串。
 */
export function getUrlParam(param, fallback) {
  const reg = new RegExp('(^|&)' + param + '=([^&]*)(&|$)');
  const search = window.location.search.substr(1);
  const hashQuery = window.location.hash.substring(window.location.hash.search(/\?/) + 1);
  const matched = search.match(reg) || hashQuery.match(reg);
  return matched ? decodeURIComponent(matched[2]) : fallback;
}

/**
 * 判断 hostname 是否为合法域名（IP / localhost 返回 false）。
 */
export function isValidHost(hostname) {
  return /^((([a-zA-Z0-9]+-?)+[a-zA-Z0-9]+\.)+[a-zA-Z]+)(:\d+)?(\/.*)?(\?.*)?(#.*)?$/.test(hostname);
}

/**
 * 根据 URL 上下文映射请求域名，用于灰度 / 多地域网关。
 */
export function getMappingHost(mapping) {
  if (!isValidHost(location.hostname) || !mapping) {
    return '';
  }
  const contextPath = location.href.split('/')[3];
  const mappingHost = mapping[contextPath];
  return mappingHost ? location.protocol + '//' + mappingHost + '.' + location.host : '';
}

/**
 * 格式化日期为 YYYY-MM-DD。
 */
export function formatDate(value) {
  return (value || '').toString().substring(0, 10);
}

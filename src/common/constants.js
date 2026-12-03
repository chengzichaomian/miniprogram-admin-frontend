/** 登录态失效的业务错误码 */
export const USER_EXPIRED_CODE = 'ZK-401';

/** 业务成功码（标准 JSON 接口） */
export const SUCCESS_CODE = '0';

/** 业务成功码（小程序云接口） */
export const CLOUD_SUCCESS_CODE = 'SUCCESS';

/** 用户信息 / 权限缓存有效期：4 分钟 */
export const CACHE_TTL = 4 * 60 * 1000;

/** 主域名上下文与请求域名的映射，多地域部署时使用 */
export const DOMAIN_MAPPING = {
  cn: 'cn',
  sg: 'sg'
};

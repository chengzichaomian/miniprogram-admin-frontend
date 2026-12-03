import { getMappingHost } from '../utils/assist';
import { DOMAIN_MAPPING } from '../common/constants';

/**
 * 请求地址 / 请求头的重写器。
 *
 * 统一处理三件事：
 *  1. 协议相对路径（//cdn/xxx）去掉域名，避免跨域；
 *  2. 按配置的 rewrite 规则替换接口前缀（网关迁移时只改配置）；
 *  3. 根据宿主域名映射出真实后端 host。
 */
class Rewrite {
  static setConfig(config) {
    Rewrite.config = config;
  }

  static getConfig() {
    return { host: '', rewrite: null, ...(Rewrite.config || {}) };
  }

  static rewriteUrl(url) {
    if (!url) {
      return url;
    }
    const config = Rewrite.getConfig();
    const host = config.host || config.baseUrl || getMappingHost(DOMAIN_MAPPING);

    if (url.startsWith('//')) {
      url = '/' + url.split('/').slice(3).join('/');
    }

    const rewrite = config.rewrite;
    if (rewrite) {
      Object.keys(rewrite).forEach(key => {
        if (url.startsWith(key)) {
          url = rewrite[key] + url.substring(key.length);
        }
      });
    }
    return host && url.startsWith('/') ? host + url : url;
  }

  static rewriteHeader(headers) {
    const { rewriteHeader } = Rewrite.getConfig();
    return typeof rewriteHeader === 'function' ? rewriteHeader(headers) : headers;
  }
}

export default Rewrite;

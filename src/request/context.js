import VueCookie from 'vue-cookies';
import Rewrite from './rewrite';
import { getCSRFToken } from './csrf';
import { SUCCESS_CODE, CLOUD_SUCCESS_CODE } from '../common/constants';

/** 不需要 CSRF Token 的接口 */
const CSRF_EXCLUDE_URLS = ['/api/system/v1.0/csrf', '/api/auth/v1.0/captcha', '/api/auth/v1.0/login', '/api/auth/v1.0/register'];

/** 非 GET 请求一律需要 CSRF Token；GET 请求由服务端下发的开关 Cookie 决定 */
function needCSRFToken(method, resource) {
  if (CSRF_EXCLUDE_URLS.some(url => resource.endsWith(url))) {
    return false;
  }
  if (method.toLowerCase() !== 'get') {
    return true;
  }
  return VueCookie.get('zk.csrf.get.validation') !== 'false';
}

function toQuery(params) {
  return Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null)
    .map(([key, value]) => key + '=' + encodeURIComponent(value))
    .join('&');
}

/**
 * HttpClient：前端所有请求的唯一出口。
 *
 * 诉求：CSRF 注入 → 请求头重写 → URL 重写 → 发起 fetch → 按协议解码并抛错。
 * 业务层（service/*）只描述「接口语义」，不关心这些细节。
 */
export class HttpClient {
  constructor() {
    this._env = null;
    Rewrite.setConfig({});
  }

  get env() {
    return this._env;
  }

  async request(method, resource, body, headers = {}) {
    method = method || 'post';
    if (!headers['csrf-token'] && needCSRFToken(method, resource)) {
      headers['csrf-token'] = await getCSRFToken();
    }

    const options = {
      method,
      headers: { 'content-type': 'application/json', ...Rewrite.rewriteHeader(headers) },
      credentials: 'same-origin'
    };

    let url = resource.startsWith('/') ? resource : '/' + resource;
    if (body) {
      if (method.toLowerCase() === 'get') {
        url += (url.indexOf('?') > 0 ? '&' : '?') + toQuery(body);
      } else {
        options.body = typeof body === 'string' ? body : JSON.stringify(body);
      }
    }
    url = Rewrite.rewriteUrl(url);

    const response = await window.fetch(url, options);
    const env = response.headers && response.headers.get && response.headers.get('zk-env');
    if (env) {
      this._env = env;
    }
    return response;
  }

  /** 标准网关协议：{ resCode: '0', result } */
  async requestJSON(method, resource, body, headers) {
    const data = await this._parse(method, resource, body, headers);
    if (data.resCode !== SUCCESS_CODE) {
      throw data;
    }
    return data.result;
  }

  /** 小程序云协议：{ responseCode: 0, content } */
  async requestCloud(method, resource, body, headers) {
    const data = await this._parse(method, resource, body, headers);
    if (data.responseCode !== 0) {
      throw data;
    }
    return data.content;
  }

  /** 小程序业务协议：{ type: 'SUCCESS', data } */
  async requestBiz(method, resource, body, headers) {
    const data = await this._parse(method, resource, body, headers);
    if (data.type !== CLOUD_SUCCESS_CODE) {
      throw data;
    }
    return data.data;
  }

  async _parse(method, resource, body, headers) {
    const response = await this.request(method, resource, body, headers);
    try {
      return (await response.json()) || {};
    } catch (err) {
      throw new Error('Network response is not in correct form.');
    }
  }
}

const http = new HttpClient();
export default http;

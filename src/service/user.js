import http from '../request/context';
import { registerCSRFFetcher } from '../request/csrf';
import { USER_EXPIRED_CODE } from '../common/constants';
import { mockApi } from '../common/mock';

const BASE = '/api/system/v1.0';

let useMock = false;

/** 由引导流程根据 config/app.json 决定是否启用 Mock */
export function enableMock(enabled) {
  useMock = !!enabled;
}

/**
 * 用户相关接口：当前登录用户、CSRF Token、登出。
 */
export const UserApi = {
  getCurrentUser() {
    return useMock ? mockApi.getCurrentUser() : http.requestJSON('GET', BASE + '/currentuser');
  },

  async fetchCSRFToken() {
    if (useMock) {
      return 'mock-csrf-token';
    }
    try {
      const result = await http.requestJSON('POST', BASE + '/csrf');
      return (result && result.token) || result;
    } catch (err) {
      // 登录态失效：标记出来，由引导流程统一跳登录页
      if (err && err.resCode === USER_EXPIRED_CODE) {
        throw Object.assign({}, err, { isLoginExpired: true });
      }
      throw err;
    }
  },

  logout() {
    return useMock ? Promise.resolve(true) : http.requestJSON('POST', '/api/auth/v1.0/logout');
  }
};

// 把 Token 获取能力注册给请求层，request → service 保持单向依赖
registerCSRFFetcher(() => UserApi.fetchCSRFToken());

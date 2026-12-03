import http from '../request/context';
import { mockDispatch } from '../common/mock';

const BASE = '/api/miniapp/api/open/hostapp-manager/v1';

let useMock = false;

export function enableMock(enabled) {
  useMock = !!enabled;
}

function post(apiName, params) {
  return useMock ? mockDispatch(apiName, params) : http.requestCloud('POST', BASE + '/' + apiName, params);
}

/**
 * 宿主 App（超级 App）管理接口：
 *  - queryAllHosts：平台内全部宿主应用
 *  - queryAssociatedHosts：当前开发者已关联的宿主应用
 *  - associateHosts / dissociateHosts：关联 / 解绑
 */
export const HostAppApi = {
  queryAllHosts: params => post('queryAllHosts', params),
  queryAssociatedHosts: params => post('queryAssociatedHosts', params),
  associateHosts: params => post('associateHosts', params),
  dissociateHosts: params => post('dissociateHosts', params)
};

import http from '../request/context';
import { mockDispatch } from '../common/mock';

const BASE = '/api/miniapp/api/open/approval/v1';

let useMock = false;

export function enableMock(enabled) {
  useMock = !!enabled;
}

function post(apiName, params) {
  return useMock ? mockDispatch(apiName, params) : http.requestBiz('POST', BASE + '/' + apiName, params);
}

/**
 * 小程序上下架审核接口（仅超级管理员可见）。
 */
export const ApprovalApi = {
  queryList: params => post('queryApprovalList', params),
  approve: params => post('approveApp', params)
};

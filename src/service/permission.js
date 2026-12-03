import http from '../request/context';
import { mockApi } from '../common/mock';

/**
 * 权限接口：平台把四类角色编码在一条 SysParameter 中，例如 "1010"。
 * 下标依次为：superAdmin / superDev / miniProgramAdmin / miniProgramDev。
 */
export const ROLE_FLAGS = ['superAdmin', 'superDev', 'miniProgramAdmin', 'miniProgramDev'];

let useMock = false;

export function enableMock(enabled) {
  useMock = !!enabled;
}

export const PermissionApi = {
  async getPrivilege() {
    const result = useMock
      ? await mockApi.getPrivilege()
      : await http.requestJSON(
          'GET',
          '/api/system/v1.0/sysparameter?sysparametername=miniprogram_privilege&ignoreError=true'
        );
    return (result && result.value) || '0000';
  }
};

export function parsePrivilege(value) {
  const digits = (value || '0000').split('');
  return ROLE_FLAGS.reduce((acc, role, index) => {
    acc[role] = digits[index] === '1';
    return acc;
  }, {});
}

import { createCachedTask } from './cache';
import { CACHE_TTL } from './constants';
import { PermissionApi, parsePrivilege } from '../service/permission';

/** 权限位串（缓存 4 分钟，并发共享） */
const task = createCachedTask(() => PermissionApi.getPrivilege(), CACHE_TTL);

export const refreshPrivilege = () => task.invalidate();

/** 返回 { superAdmin, superDev, miniProgramAdmin, miniProgramDev } 四个布尔位 */
export async function getPermission() {
  return parsePrivilege(await task());
}

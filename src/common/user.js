import { createCachedTask } from './cache';
import { CACHE_TTL } from './constants';
import { UserApi } from '../service/user';

/** 当前登录用户（缓存 4 分钟，并发共享） */
const task = createCachedTask(() => UserApi.getCurrentUser(), CACHE_TTL);

export const getCurrentUser = task;
export const refreshCurrentUser = () => task.invalidate();

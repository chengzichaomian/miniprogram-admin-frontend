/**
 * 内置 Mock 数据。
 *
 * 未接真实后端时（config/app.json 中 mock = true）直接返回演示数据，
 * 让作品可以直接用静态服务器打开，看到完整界面与交互。
 * 关闭方式：把 app.json 的 mock 改为 false。
 */
import { createCachedTask } from './cache';
import { CACHE_TTL } from './constants';

const HOST_APPS = [
  { hostAppId: '10001', hostAppName: 'Zekun Workspace', enterpriseName: 'Zekun Lab', createTime: '2024-03-12 09:20:00' },
  { hostAppId: '10002', hostAppName: 'Smart Campus', enterpriseName: 'Zekun Education', createTime: '2024-05-08 14:02:11' },
  { hostAppId: '10003', hostAppName: 'Retail Cloud', enterpriseName: 'Zekun Commerce', createTime: '2024-06-21 10:45:30' },
  { hostAppId: '10004', hostAppName: 'City Service', enterpriseName: 'Zekun Government', createTime: '2024-07-02 17:30:08' },
  { hostAppId: '10005', hostAppName: 'Finance Inspector', enterpriseName: 'Zekun Fintech', createTime: '2024-08-19 08:15:47' }
];

const state = {
  associated: ['10001', '10002'],
  approvalList: [
    { id: 'A-2041', appName: 'Invoice Assistant', owner: 'Zekun Lab', status: 'PENDING', submitTime: '2024-11-02 10:12' },
    { id: 'A-2042', appName: 'Attendance Kiosk', owner: 'Zekun Education', status: 'PENDING', submitTime: '2024-11-03 16:40' }
  ]
};

function filterHosts(keyword) {
  if (!keyword) {
    return HOST_APPS;
  }
  return HOST_APPS.filter(item => item.hostAppName.toLowerCase().indexOf(keyword.toLowerCase()) > -1);
}

function paginate(list, page = 1, pageSize = 10) {
  const start = (page - 1) * pageSize;
  return {
    entries: list.slice(start, start + pageSize),
    pagination: { page, pageSize, entryCount: list.length }
  };
}

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

const mockUser = createCachedTask(
  async () => ({ userId: 'zekun-demo', userName: 'Zekun', tenantName: 'Zekun Lab' }),
  CACHE_TTL
);

const mockPrivilege = createCachedTask(async () => ({ value: '1110' }), CACHE_TTL);

/** 小程序云接口的 Mock 路由表 */
const ROUTES = {
  async queryAssociatedHosts({ hostAppName, page, pageSize }) {
    return paginate(
      filterHosts(hostAppName).filter(item => state.associated.indexOf(item.hostAppId) > -1),
      page,
      pageSize
    );
  },
  async queryAllHosts({ hostAppName }) {
    return { entries: filterHosts(hostAppName) };
  },
  async associateHosts({ hostAppIds }) {
    hostAppIds.forEach(id => state.associated.indexOf(id) === -1 && state.associated.push(id));
    return true;
  },
  async dissociateHosts({ hostAppIds }) {
    state.associated = state.associated.filter(id => hostAppIds.indexOf(id) === -1);
    return true;
  },
  async queryApprovalList() {
    return { entries: state.approvalList };
  },
  async approveApp({ id, approved }) {
    const target = state.approvalList.find(item => item.id === id);
    if (target) {
      target.status = approved ? 'APPROVED' : 'REJECTED';
    }
    return true;
  }
};

/** 统一 Mock 调度：模拟网络延迟，让 loading 状态可见 */
export async function mockDispatch(apiName, params) {
  const handler = ROUTES[apiName];
  if (!handler) {
    throw new Error('Mock api not found: ' + apiName);
  }
  await delay(260);
  return handler(params || {});
}

export const mockApi = {
  getCurrentUser: () => mockUser(),
  getPrivilege: () => mockPrivilege()
};

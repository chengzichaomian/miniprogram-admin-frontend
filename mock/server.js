const http = require('node:http');

/**
 * 本地开发用的极简后端桩（无需连接真实服务即可联调前端链路）。
 *   启动：npm run mock        （默认端口 9090）
 * 它与 src/common/mock.js 的区别：这个是真实 HTTP 服务，
 * 用来验证 fetch → CSRF → 协议解析 → 视图渲染 的完整链路。
 */
const PORT = process.env.MOCK_PORT || 9090;
const sessions = {};
const csrfTokens = new Set();
let csrfSeq = 0;

const CLOUD_RESP = (content) => ({ responseCode: 0, content });

const hostApps = [
  { hostAppId: '10001', hostAppName: 'Zekun Workspace', enterpriseName: 'Zekun Lab', createTime: '2024-03-12 09:20:00' },
  { hostAppId: '10002', hostAppName: 'Smart Campus', enterpriseName: 'Zekun Education', createTime: '2024-05-08 14:02:11' },
  { hostAppId: '10003', hostAppName: 'Retail Cloud', enterpriseName: 'Zekun Commerce', createTime: '2024-06-21 10:45:30' }
];
let associated = ['10001', '10002'];

function readBody(req) {
  return new Promise(resolve => {
    let raw = '';
    req.on('data', chunk => (raw += chunk));
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        resolve({});
      }
    });
  });
}

function send(res, payload, extraHeaders) {
  res.writeHead(200, { 'content-type': 'application/json', 'zk-env': 'dev', ...(extraHeaders || {}) });
  res.end(JSON.stringify(payload));
}

function filterHosts(keyword) {
  const cap = (keyword || '').toLowerCase();
  return hostApps.filter(item => !cap || item.hostAppName.toLowerCase().includes(cap));
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const path = url.pathname;
  const body = await readBody(req);

  // 1. 登录态
  if (path === '/api/system/v1.0/currentuser') {
    return send(res, { resCode: '0', result: { userId: 'dev-user', userName: 'Zekun', tenantName: 'Zekun Lab' } });
  }

  // 2. CSRF Token
  if (path === '/api/system/v1.0/csrf') {
    const token = 'csrf-' + ++csrfSeq;
    csrfTokens.add(token);
    return send(res, { resCode: '0', result: { token } });
  }

  // 3. 权限位
  if (path === '/api/system/v1.0/sysparameter') {
    return send(res, { resCode: '0', result: { value: '1110' } });
  }

  // 4. 写接口校验 CSRF
  if (req.method !== 'GET' && !path.startsWith('/api/auth/')) {
    const token = req.headers['csrf-token'];
    const cookie = req.headers.cookie || '';
    if (!token || !csrfTokens.has(token) || cookie.indexOf('zk.csrf.get.validation=false') > -1) {
      return send(res, { resCode: 'ZK-403', errMsg: 'Invalid CSRF token' });
    }
  }

  // 5. 宿主应用接口（小程序云协议）
  if (path.startsWith('/api/miniapp/api/open/hostapp-manager/v1/')) {
    const api = path.split('/').pop();
    const { hostAppName = '', page = 1, pageSize = 10 } = body;
    if (api === 'queryAllHosts') return send(res, CLOUD_RESP({ entries: filterHosts(hostAppName) }));
    if (api === 'queryAssociatedHosts') {
      const list = filterHosts(hostAppName).filter(item => associated.includes(item.hostAppId));
      const start = (page - 1) * pageSize;
      return send(res, CLOUD_RESP({ entries: list.slice(start, start + pageSize), pagination: { page, pageSize, entryCount: list.length } }));
    }
    if (api === 'associateHosts') {
      (body.hostAppIds || []).forEach(id => !associated.includes(id) && associated.push(id));
      return send(res, CLOUD_RESP(true));
    }
    if (api === 'dissociateHosts') {
      associated = associated.filter(id => !(body.hostAppIds || []).includes(id));
      return send(res, CLOUD_RESP(true));
    }
  }

  // 6. 审核接口（业务协议）
  if (path.startsWith('/api/miniapp/api/open/approval/v1/')) {
    const pending = [{ id: 'A-2041', appName: 'Invoice Assistant', owner: 'Zekun Lab', status: 'PENDING', submitTime: '2024-11-02 10:12' }];
    return send(res, { type: 'SUCCESS', data: { entries: pending } });
  }

  // 7. 登出
  if (path === '/api/auth/v1.0/logout') {
    return send(res, { resCode: '0', result: true });
  }

  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ resCode: 'ZK-404', errMsg: 'Not found: ' + path }));
});

server.listen(PORT, () => {
  console.log('[zekun-mock] listening on http://127.0.0.1:' + PORT);
});

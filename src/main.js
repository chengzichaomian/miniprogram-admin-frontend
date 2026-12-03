import { createApp } from 'vue';
import VueCookie from 'vue-cookies';
import ElementPlus, { ElMessage } from 'element-plus';
import * as ElementPlusIcons from '@element-plus/icons-vue';

import 'element-plus/dist/index.css';
import './style/index.scss';

import App from './App.vue';
import router from './router';
import i18n from './locale';
import { initAppConfig } from './common/config';
import { getCurrentUser } from './common/user';
import { getPermission } from './common/permission';
import { getLocale } from './utils/assist';
import * as UserService from './service/user';
import * as PermissionService from './service/permission';
import * as HostAppService from './service/hostapp';
import * as ApprovalService from './service/approval';

const app = createApp(App);

/* 1. 全量注册 Element Plus 图标：菜单配置里用字符串（如 "Grid"）即可渲染图标 */
Object.entries(ElementPlusIcons).forEach(([name, component]) => app.component(name, component));

/* 2. 语言写入 Cookie（主域名 + 二级域名同时生效） */
const locale = getLocale();
VueCookie.set('u-locale', locale);
if (location.hostname.indexOf('.') > -1) {
  VueCookie.set('u-locale', locale, null, null, '.' + location.hostname);
}

/* 3. 引导流程见 docs/SEQUENCE.md 图 1 */
bootstrap();

async function bootstrap() {
  let config = { external: {}, sdk: [] };
  try {
    config = await initAppConfig();
  } catch (err) {
    ElMessage.error('Load config failed');
    return;
  }

  const useMock = !!config.mock;
  [UserService, PermissionService, HostAppService, ApprovalService].forEach(service => service.enableMock(useMock));

  try {
    const [currentUser, permission] = await Promise.all([getCurrentUser(), getPermission()]);
    app.provide('$currentUser', currentUser);
    app.provide('$permission', permission);
    app.provide('$bootstrapConfig', config);
    app.use(i18n);
    app.use(router);
    app.use(ElementPlus);
    app.mount('#app');
  } catch (err) {
    if (err && (err.isLoginExpired || err.errCode === 'ZK-401')) {
      redirectToLogin(config);
    } else {
      /* 登录失效之外的异常（接口 5xx、网关错误等）提示，不阻塞渲染 */
    console.warn('[bootstrap]', err && (err.errMsg || err.message));
    ElMessage.error((err && err.errMsg) || 'Init failed');
    }
  }
}

function redirectToLogin(config) {
  const login = config.external && config.external.login;
  if (!login) {
    ElMessage.error('Not login');
    return;
  }
  const topWindow = window.self.top || window.self;
  const destination = topWindow.location.pathname + topWindow.location.search + topWindow.location.hash;
  topWindow.location.href = login + '?redirect=' + encodeURIComponent(destination);
}

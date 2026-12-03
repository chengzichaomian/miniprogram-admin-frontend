import { createRouter, createWebHashHistory } from 'vue-router';
import menus from '../config/menu.json';
import { getUrlParam } from './utils/assist';

/**
 * 路由表由 config/menu.json 自动生成：
 *  - 叶子菜单 n 对应 views/n.vue；
 *  - 没有对应视图的叶子菜单统一走 external-view.vue（内嵌 iframe 打开外部子应用）。
 * 新增页面 = 新增一个 views/xxx.vue + 在 menu.json 里加一项，无需改这里。
 */
const views = require.context('./views', false, /\.vue$/);
const viewFiles = views.keys().map(key => key.replace(/^\.\//, '').replace(/\.vue$/, ''));

const routes = [
  { path: '/', redirect: '/home' }
];

function registerMenu(menu) {
  if (menu.children && menu.children.length) {
    menu.children.forEach(registerMenu);
    return;
  }
  const route = {
    path: '/' + menu.name,
    name: menu.name,
    meta: { label: menu.label, permissions: menu.permissions || [] }
  };
  if (viewFiles.includes(menu.name)) {
    // require.context 返回的就是组件对象，需要用 async 包一层才满足「异步组件 = 返回 Promise 的函数」
    route.component = async () => views('./' + menu.name + '.vue');
  } else {
    route.component = () => import('./views/external-view.vue');
    route.props = () => ({ src: menu.external || '' });
  }
  routes.push(route);
}

menus.forEach(registerMenu);

/* 首页固定在根路径 */
routes.push({ path: '/home', name: 'home', component: () => import('./views/overview.vue') });

/* 未知路径回首页 */
routes.push({ path: '/:pathMatch(.*)*', redirect: '/home' });

/** 第一个可访问菜单：菜单挂载后没有指定菜单时用它兜底 */
export function firstAccessibleMenu(permission) {
  const walk = list => {
    for (const menu of list) {
      const allowed = !menu.permissions || menu.permissions.length === 0 || menu.permissions.some(p => permission[p]);
      if (!allowed) {
        continue;
      }
      if (menu.children && menu.children.length) {
        const child = walk(menu.children);
        if (child) {
          return child;
        }
      } else {
        return menu;
      }
    }
    return null;
  };
  return walk(menus) || menus[0];
}

export const currentMenuName = () => getUrlParam('__menuName');

export default createRouter({
  history: createWebHashHistory(),
  routes
});

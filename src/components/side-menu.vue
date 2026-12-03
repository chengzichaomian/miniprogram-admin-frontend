<template>
  <aside class="side-menu">
    <div class="brand">
      <span class="brand-logo">{{ brandInitial }}</span>
      <span class="brand-name">{{ brand }}</span>
    </div>

    <el-menu :default-active="activeMenu" class="menu-list" :collapse="false" @select="onSelect">
      <template v-for="menu in visibleMenus" :key="menu.name">
        <el-sub-menu v-if="menu.children && menu.children.length" :index="menu.name">
          <template #title>
            <el-icon class="menu-icon"><component :is="menu.icon" /></el-icon>
            <span>{{ $t(menu.label) }}</span>
          </template>
          <el-menu-item v-for="child in visibleChildren(menu)" :key="child.name" :index="child.name">
            {{ $t(child.label) }}
          </el-menu-item>
        </el-sub-menu>
        <el-menu-item v-else :index="menu.name">
          <el-icon class="menu-icon"><component :is="menu.icon" /></el-icon>
          <span>{{ $t(menu.label) }}</span>
        </el-menu-item>
      </template>
    </el-menu>

    <div class="side-footer">
      <span>v{{ version }}</span>
      <span v-if="mocked" class="mock-tag">MOCK</span>
    </div>
  </aside>
</template>

<script>
import menus from '../../config/menu.json';
import packageInfo from '../../package.json';
import { getUrlParam } from '../utils/assist';

export default {
  name: 'SideMenu',
  inject: ['$permission', '$bootstrapConfig'],
  data() {
    return {
      activeMenu: getUrlParam('__menuName') || 'home',
      version: packageInfo.version,
      brand: (this.$bootstrapConfig.brand && this.$bootstrapConfig.brand.toUpperCase()) || 'ZEKUN',
      mocked: !!this.$bootstrapConfig.mock
    };
  },
  computed: {
    /* 品牌首字母，用于侧边栏 Logo 方块 */
    brandInitial() {
      return (this.brand || 'Z').charAt(0);
    },
    /* 无权限 / 隐藏的菜单直接不渲染（菜单即权限模型） */
    visibleMenus() {
      return menus.filter(menu => this.allowed(menu));
    }
  },
  watch: {
    $route: {
      immediate: true,
      handler(route) {
        this.activeMenu = route.query.__menuName || route.name || this.activeMenu;
      }
    }
  },
  methods: {
    allowed(menu) {
      if (menu.hidden) {
        return false;
      }
      const permissions = menu.permissions || [];
      return permissions.length === 0 || permissions.some(p => this.$permission[p]);
    },
    visibleChildren(menu) {
      return (menu.children || []).filter(child => this.allowed(child));
    },
    onSelect(name) {
      if (this.$route.query.__menuName === name) {
        return;
      }
      this.$router.push({ name, query: { __menuName: name } });
    }
  }
};
</script>

<style lang="scss" scoped>
.side-menu {
  width: 232px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  background: #ffffff;
  border-right: 1px solid #ededf2;
}

.brand {
  display: flex;
  align-items: center;
  height: 64px;
  padding: 0 20px;
  border-bottom: 1px solid #ededf2;

  .brand-logo {
    width: 28px;
    height: 28px;
    margin-right: 10px;
    border-radius: 8px;
    background: linear-gradient(135deg, #4f7cff 0%, #7a5cff 100%);
    color: #fff;
    font-weight: 700;
    font-size: 16px;
    line-height: 28px;
    text-align: center;
  }

  .brand-name {
    font-size: 18px;
    font-weight: 700;
    letter-spacing: 2px;
    color: #1f2430;
  }
}

.menu-list {
  flex: 1;
  border-right: 0;
  padding: 8px;
  overflow-y: auto;
  --el-menu-active-color: #0062ff;
  --el-menu-hover-bg-color: #f4f8ff;

  :deep(.el-menu-item),
  :deep(.el-sub-menu__title) {
    height: 42px;
    line-height: 42px;
    border-radius: 8px;
    margin-bottom: 4px;
  }

  :deep(.el-menu-item.is-active) {
    background: #f4f8ff;
    font-weight: 500;
  }

  .menu-icon {
    margin-right: 8px;
  }
}

.side-footer {
  height: 40px;
  padding: 0 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: #91919e;
  border-top: 1px solid #ededf2;

  .mock-tag {
    padding: 0 6px;
    border-radius: 4px;
    background: #fff4e5;
    color: #ff8f1f;
  }
}
</style>

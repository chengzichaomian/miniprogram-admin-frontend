<template>
  <div class="layout">
    <app-header v-if="showHeader" />
    <div class="layout-body">
      <side-menu />
      <main class="layout-main">
        <router-view :key="$route.fullPath" />
      </main>
    </div>
  </div>
</template>

<script>
import AppHeader from './components/app-header.vue';
import SideMenu from './components/side-menu.vue';

export default {
  name: 'App',
  components: { AppHeader, SideMenu },
  inject: ['$bootstrapConfig'],
  computed: {
    /* 被宿主平台以 iframe 内嵌时（frame = true）隐藏自带顶栏，避免双重头部 */
    showHeader() {
      return !(this.$bootstrapConfig.external && this.$bootstrapConfig.external.frame);
    }
  }
};
</script>

<style lang="scss" scoped>
.layout {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
}

.layout-body {
  flex: 1;
  display: flex;
  min-height: 0;
}

.layout-main {
  flex: 1;
  padding: 20px 24px;
  background: #f6f6f9;
  overflow: auto;
}
</style>

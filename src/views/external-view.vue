<template>
  <iframe class="external-frame" :src="realSrc" title="external view" />
</template>

<script>
import { getMappingHost } from '../utils/assist';

/**
 * 内嵌外部子应用：菜单项配置 external 路径时走这个视图。
 * 支持多地域域名映射（例如 cn.xxx.com → cn-gateway.xxx.com）。
 */
export default {
  name: 'ExternalView',
  props: {
    src: { type: String, default: '' }
  },
  computed: {
    realSrc() {
      if (!this.src) {
        return '';
      }
      return getMappingHost({ cn: 'cn', sg: 'sg' }) + this.src;
    }
  }
};
</script>

<style scoped>
.external-frame {
  width: 100%;
  height: calc(100vh - 112px);
  border: 0;
  border-radius: 8px;
  background: #fff;
}
</style>

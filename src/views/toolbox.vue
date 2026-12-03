<template>
  <div class="toolbox">
    <page-header title="Development Toolbox" description="Four ways to keep your mini program iterating fast." />

    <div class="tool-grid">
      <el-card v-for="tool in tools" :key="tool.key" shadow="hover" class="tool-card">
        <div class="tool-head">
          <el-icon class="tool-icon"><component :is="tool.icon" /></el-icon>
          <span class="tool-title">{{ tool.title }}</span>
        </div>
        <p class="tool-desc">{{ tool.desc }}</p>
        <div class="tool-actions">
          <el-button
            v-for="action in tool.actions"
            :key="action.label"
            :type="action.primary ? 'primary' : 'default'"
            :plain="action.primary"
            size="small"
            @click="open(action)"
          >
            {{ action.label }}
          </el-button>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script>
import { Monitor, Connection, SetUp, Document } from '@element-plus/icons-vue';
import PageHeader from '../components/page-header.vue';

export default {
  name: 'ToolboxPage',
  components: { PageHeader },
  inject: ['$bootstrapConfig'],
  setup() {
    return { Monitor, Connection, SetUp, Document };
  },
  computed: {
    links() {
      const external = this.$bootstrapConfig.external || {};
      return { ide: external.ideDownload, help: external.helpDoc };
    },
    tools() {
      return [
        {
          key: 'ide',
          icon: 'Monitor',
          title: 'IDE development',
          desc: 'Debug APIs and pages, preview and publish mini programs with the Zekun IDE.',
          actions: [{ label: 'Download IDE', url: this.links.ide, primary: true }]
        },
        {
          key: 'web',
          icon: 'Connection',
          title: 'Web to mini program',
          desc: 'Convert an existing H5 web application into a mini program without rewriting business code.',
          actions: [{ label: 'Read guide', url: this.links.help }]
        },
        {
          key: 'sdk',
          icon: 'SetUp',
          title: 'SDK integration',
          desc: 'Embed the runtime into a native host app and publish your mini program inside it.',
          actions: [{ label: 'Download SDK', route: 'sdk', primary: true }]
        },
        {
          key: 'doc',
          icon: 'Document',
          title: 'Platform API docs',
          desc: 'Open interfaces for host app management, approval workflow and permission query.',
          actions: [{ label: 'Open docs', url: this.links.help }]
        }
      ];
    }
  },
  methods: {
    open(action) {
      if (action.route) {
        this.$router.push({ name: action.route, query: { __menuName: action.route } });
        return;
      }
      if (action.url) {
        window.open(action.url);
      } else {
        this.$message.info('Link is not configured in config/app.json');
      }
    }
  }
};
</script>

<style lang="scss" scoped>
.tool-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.tool-card {
  width: 320px;
  border-radius: 10px;

  .tool-head {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .tool-icon {
    font-size: 20px;
    color: #0062ff;
  }

  .tool-title {
    font-size: 15px;
    font-weight: 600;
    color: #1f2430;
  }

  .tool-desc {
    margin: 12px 0 16px;
    min-height: 40px;
    font-size: 13px;
    line-height: 20px;
    color: #666;
  }

  .tool-actions {
    display: flex;
    gap: 8px;
  }
}
</style>

<template>
  <div class="version-card">
    <div class="version-head">
      <div class="version-left">
        <el-icon class="version-icon"><Files /></el-icon>
        <span class="version-no">Version No: {{ item.versionNum }}</span>
      </div>
      <span class="version-time">Update Time: {{ item.updateTime }}</span>
      <el-button type="primary" plain size="small" @click="$emit('download', item)">
        <el-icon class="btn-icon"><Download /></el-icon>
        Download SDK
      </el-button>
    </div>
    <div class="version-body">
      <span class="remarks">Update Description: </span>
      <clamp-text :text="detail" />
    </div>
  </div>
</template>

<script>
import { Files, Download } from '@element-plus/icons-vue';
import ClampText from '../components/clamp-text.vue';

export default {
  name: 'SdkVersionCard',
  components: { ClampText },
  props: {
    item: { type: Object, required: true },
    locale: { type: String, default: 'en_US' }
  },
  emits: ['download'],
  setup() {
    return { Files, Download };
  },
  computed: {
    detail() {
      const map = this.item.updateDetail || {};
      return map[this.locale] || map.en_US || map.zh_CN || '';
    }
  }
};
</script>

<style lang="scss" scoped>
.version-card {
  margin-bottom: 16px;
  background: #fff;
  border: 1px solid #ededf2;
  border-radius: 10px;
  box-shadow: 0 0 8px rgba(0, 0, 0, 0.04);
}

.version-head {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 14px 20px;
  border-bottom: 1px solid #ededf2;

  .version-left {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .version-icon {
    color: #0062ff;
  }

  .version-no {
    font-size: 15px;
    font-weight: 500;
    color: #1f2430;
  }

  .version-time {
    font-size: 13px;
    color: #91919e;
  }

  .btn-icon {
    margin-right: 4px;
  }
}

.version-body {
  display: flex;
  gap: 6px;
  padding: 14px 20px;
  font-size: 13px;
  color: #333;

  .remarks {
    flex-shrink: 0;
  }
}
</style>

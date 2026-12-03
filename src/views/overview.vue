<template>
  <div class="overview">
    <page-header title="Overview" description="Zekun mini program platform console" />

    <el-row :gutter="16" class="stat-row">
      <el-col v-for="stat in stats" :key="stat.label" :span="6">
        <el-card shadow="never" class="stat-card">
          <p class="stat-label">{{ stat.label }}</p>
          <p class="stat-value">{{ stat.value }}</p>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="never" class="role-card">
      <template #header>
        <span class="role-title">Signed in as {{ $currentUser.userName }}</span>
      </template>
      <div class="role-list">
        <el-tag v-for="role in roles" :key="role.name" :type="role.enabled ? 'primary' : 'info'" effect="plain">
          {{ role.name }}
        </el-tag>
      </div>
      <p class="role-tip">
        Left navigation is rendered from <code>config/menu.json</code> and filtered by these permission bits.
      </p>
    </el-card>
  </div>
</template>

<script>
import PageHeader from '../components/page-header.vue';
import { ROLE_FLAGS } from '../service/permission';

export default {
  name: 'OverviewPage',
  components: { PageHeader },
  inject: ['$currentUser', '$permission'],
  computed: {
    roles() {
      return ROLE_FLAGS.map(name => ({ name, enabled: !!this.$permission[name] }));
    },
    stats() {
      return [
        { label: 'Associated host apps', value: '2' },
        { label: 'Pending approval', value: '2' },
        { label: 'SDK latest', value: '2.4.0' },
        { label: 'Permission bits', value: this.roles.filter(r => r.enabled).length + '/4' }
      ];
    }
  }
};
</script>

<style lang="scss" scoped>
.stat-row {
  margin-bottom: 16px;
}

.stat-card {
  border-radius: 10px;

  .stat-label {
    margin: 0;
    font-size: 13px;
    color: #91919e;
  }

  .stat-value {
    margin: 10px 0 0;
    font-size: 26px;
    font-weight: 600;
    color: #1f2430;
  }
}

.role-card {
  border-radius: 10px;

  .role-title {
    font-weight: 600;
  }

  .role-list {
    display: flex;
    gap: 10px;
  }

  .role-tip {
    margin: 12px 0 0;
    font-size: 13px;
    color: #91919e;

    code {
      padding: 1px 6px;
      border-radius: 4px;
      background: #f2f3f7;
    }
  }
}
</style>

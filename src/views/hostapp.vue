<template>
  <div class="hostapp">
    <page-header title="Associated Host Apps" description="Associate a host app to publish your mini program inside it.">
      <template #extra>
        <el-input
          v-model="query.hostAppName"
          class="search-input"
          placeholder="Search host app name"
          clearable
          :prefix-icon="Search"
          @clear="init"
          @keyup.enter="init"
        />
      </template>
    </page-header>

    <div v-loading="loading" class="card-grid">
      <el-card v-if="canAssociate" shadow="hover" class="add-card" @click="openAddDialog">
        <el-icon class="add-icon"><Plus /></el-icon>
        <span>Associate a new host app</span>
      </el-card>

      <el-card v-for="item in list" :key="item.hostAppId" shadow="hover" class="host-card">
        <div class="host-head">
          <div class="host-icon">{{ item.hostAppName.charAt(0) }}</div>
          <el-dropdown v-if="canAssociate" trigger="click" @command="unbind(item)">
            <el-icon class="more-icon"><MoreFilled /></el-icon>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item>Unbind</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
        <p class="host-name">{{ item.hostAppName }}</p>
        <p class="host-line">Enterprise: {{ item.enterpriseName }}</p>
        <p class="host-line">Created: {{ formatDate(item.createTime) }}</p>
      </el-card>
    </div>

    <el-empty v-if="!loading && list.length === 0" description="No associated host app" />

    <el-pagination
      v-model:current-page="query.page"
      v-model:page-size="query.pageSize"
      class="pager"
      background
      layout="total, sizes, prev, pager, next"
      :page-sizes="[10, 20, 50]"
      :total="total"
      @current-change="init"
      @size-change="init"
    />

    <associate-dialog ref="associateDialog" @done="init" />
  </div>
</template>

<script>
import { Plus, Search, MoreFilled } from '@element-plus/icons-vue';
import PageHeader from '../components/page-header.vue';
import AssociateDialog from './associate-dialog.vue';
import { HostAppApi } from '../service/hostapp';
import { formatDate } from '../utils/assist';

const NAME_PATTERN = /^[\u4e00-\u9fa5\w]*$/;

export default {
  name: 'HostApp',
  components: { PageHeader, AssociateDialog },
  inject: ['$permission'],
  setup() {
    return { Plus, Search, MoreFilled };
  },
  data() {
    return {
      loading: false,
      list: [],
      total: 0,
      query: { hostAppName: '', page: 1, pageSize: 10 }
    };
  },
  computed: {
    /* 只有小程序开发者可以维护关联关系，超级管理员只读 */
    canAssociate() {
      return this.$permission.miniProgramDev || this.$permission.miniProgramAdmin;
    }
  },
  mounted() {
    this.init();
  },
  methods: {
    formatDate,
    validate() {
      if (!NAME_PATTERN.test(this.query.hostAppName)) {
        this.$message.warning('Only letters, numbers, Chinese or underscore are allowed');
        this.list = [];
        this.total = 0;
        return false;
      }
      return true;
    },
    async init() {
      if (!this.validate()) {
        return;
      }
      this.loading = true;
      try {
        const res = await HostAppApi.queryAssociatedHosts(this.query);
        this.list = res.entries || [];
        this.total = (res.pagination && res.pagination.entryCount) || 0;
      } catch (err) {
        this.$message.error('Load host apps failed');
      } finally {
        this.loading = false;
      }
    },
    openAddDialog() {
      this.$refs.associateDialog.open();
    },
    async unbind(item) {
      try {
        await this.$confirm('Are you sure you want to unbind "' + item.hostAppName + '"?', 'Confirm', {
          confirmButtonText: 'OK',
          cancelButtonText: 'Cancel',
          type: 'warning'
        });
      } catch (err) {
        return;
      }
      try {
        await HostAppApi.dissociateHosts({ hostAppIds: [item.hostAppId] });
        this.$message.success('Unbind successfully');
        this.init();
      } catch (err) {
        this.$message.error('Unbind failed');
      }
    }
  }
};
</script>

<style lang="scss" scoped>
.search-input {
  width: 300px;

  :deep(.el-input__wrapper) {
    border-radius: 18px;
  }
}

.card-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  min-height: 160px;
}

.host-card,
.add-card {
  width: 320px;
  border-radius: 10px;
}

.add-card {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 176px;
  border-style: dashed;
  cursor: pointer;
  color: #666;
  gap: 10px;

  .add-icon {
    font-size: 20px;
  }
}

.host-head {
  display: flex;
  align-items: center;
  justify-content: space-between;

  .host-icon {
    width: 40px;
    height: 40px;
    border-radius: 10px;
    background: linear-gradient(135deg, #4f7cff 0%, #7a5cff 100%);
    color: #fff;
    font-size: 18px;
    font-weight: 600;
    line-height: 40px;
    text-align: center;
  }

  .more-icon {
    cursor: pointer;
    color: #91919e;
  }
}

.host-name {
  margin: 14px 0 8px;
  font-size: 16px;
  font-weight: 600;
  color: #1f2430;
}

.host-line {
  margin: 4px 0;
  font-size: 13px;
  color: #666;
}

.pager {
  margin-top: 16px;
  justify-content: flex-end;
}
</style>

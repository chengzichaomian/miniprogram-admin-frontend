<template>
  <el-dialog v-model="visible" title="Associate a new host app" width="720px">
    <el-input
      v-model="keyword"
      class="search-input"
      placeholder="Input host app name and press Enter"
      clearable
      :prefix-icon="Search"
      @clear="loadList"
      @keyup.enter="loadList"
    />

    <el-table v-loading="loading" :data="tableData" height="340" row-key="hostAppId" class="result-table">
      <el-table-column prop="hostAppName" label="Host app name" />
      <el-table-column prop="enterpriseName" label="Enterprise" />
      <el-table-column prop="createTime" label="Created" width="130" />
      <el-table-column label="Handle" width="120" align="center">
        <template #default="{ row }">
          <el-button type="primary" plain @click="associate(row)">Associate</el-button>
        </template>
      </el-table-column>
      <template #empty>
        <span>No host app available</span>
      </template>
    </el-table>
  </el-dialog>
</template>

<script>
import { Search } from '@element-plus/icons-vue';
import { HostAppApi } from '../service/hostapp';
import { formatDate } from '../utils/assist';

const NAME_PATTERN = /^[\u4e00-\u9fa5\w]*$/;

export default {
  name: 'AssociateDialog',
  emits: ['done'],
  setup() {
    return { Search };
  },
  data() {
    return {
      visible: false,
      loading: false,
      keyword: '',
      tableData: []
    };
  },
  methods: {
    open() {
      this.visible = true;
      this.keyword = '';
      this.tableData = [];
    },
    async loadList() {
      if (!NAME_PATTERN.test(this.keyword)) {
        this.tableData = [];
        return;
      }
      this.loading = true;
      try {
        const query = { hostAppName: this.keyword, page: 1, pageSize: 10000 };
        /* 并行拉「全部宿主」与「已关联宿主」，再取差集 —— 只展示可关联的 */
        const [all, mine] = await Promise.all([HostAppApi.queryAllHosts(query), HostAppApi.queryAssociatedHosts(query)]);
        const associatedIds = (mine.entries || []).map(item => item.hostAppId);
        this.tableData = (all.entries || [])
          .filter(item => associatedIds.indexOf(item.hostAppId) === -1)
          .map(item => ({ ...item, createTime: formatDate(item.createTime) }));
      } catch (err) {
        this.$message.error('Load host apps failed');
      } finally {
        this.loading = false;
      }
    },
    async associate(row) {
      try {
        await this.$confirm('Are you sure you want to associate "' + row.hostAppName + '"?', 'Confirm', {
          confirmButtonText: 'OK',
          cancelButtonText: 'Cancel',
          type: 'success'
        });
      } catch (err) {
        return;
      }
      try {
        await HostAppApi.associateHosts({ hostAppIds: [row.hostAppId] });
        this.$message.success('Associate successfully');
        this.visible = false;
        this.$emit('done');
      } catch (err) {
        this.$message.error('Associate failed');
      }
    }
  }
};
</script>

<style lang="scss" scoped>
.search-input {
  margin-bottom: 12px;

  :deep(.el-input__wrapper) {
    border-radius: 18px;
    background: #f6f6f9;
  }
}

.result-table {
  border-radius: 8px;
}
</style>

<template>
  <div class="approval">
    <page-header title="Application Approval" description="Review mini programs submitted for publishing (super administrator only)." />

    <el-card shadow="never" class="approval-card">
      <el-table v-loading="loading" :data="list" row-key="id">
        <el-table-column prop="id" label="ID" width="110" />
        <el-table-column prop="appName" label="Mini program" />
        <el-table-column prop="owner" label="Owner" />
        <el-table-column prop="submitTime" label="Submitted" width="170" />
        <el-table-column label="Status" width="130">
          <template #default="{ row }">
            <el-tag :type="statusType(row.status)" effect="plain">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="Handle" width="200" align="right">
          <template #default="{ row }">
            <template v-if="row.status === 'PENDING'">
              <el-button size="small" type="primary" plain @click="review(row, true)">Approve</el-button>
              <el-button size="small" @click="review(row, false)">Reject</el-button>
            </template>
            <span v-else class="done-text">Reviewed</span>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script>
import PageHeader from '../components/page-header.vue';
import { ApprovalApi } from '../service/approval';

export default {
  name: 'ApprovalPage',
  components: { PageHeader },
  data() {
    return {
      loading: false,
      list: []
    };
  },
  mounted() {
    this.init();
  },
  methods: {
    statusType(status) {
      return { PENDING: 'warning', APPROVED: 'success', REJECTED: 'danger' }[status] || 'info';
    },
    async init() {
      this.loading = true;
      try {
        const res = await ApprovalApi.queryList({});
        this.list = res.entries || [];
      } catch (err) {
        this.$message.error('Load approval list failed');
      } finally {
        this.loading = false;
      }
    },
    async review(row, approved) {
      try {
        await this.$confirm(
          (approved ? 'Approve ' : 'Reject ') + '"' + row.appName + '"?',
          'Confirm',
          { confirmButtonText: 'OK', cancelButtonText: 'Cancel', type: approved ? 'success' : 'warning' }
        );
      } catch (err) {
        return;
      }
      try {
        await ApprovalApi.approve({ id: row.id, approved });
        this.$message.success(approved ? 'Approved' : 'Rejected');
        this.init();
      } catch (err) {
        this.$message.error('Review failed');
      }
    }
  }
};
</script>

<style lang="scss" scoped>
.approval-card {
  border-radius: 10px;
}

.done-text {
  font-size: 13px;
  color: #91919e;
}
</style>

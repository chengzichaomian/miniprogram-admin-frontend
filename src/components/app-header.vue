<template>
  <header class="app-header">
    <div class="header-title">
      <span class="product">{{ product }}</span>
      <el-tag v-if="mocked" size="small" type="warning" effect="plain">Mock</el-tag>
    </div>

    <div class="header-right">
      <el-input v-model="keyword" class="header-search" placeholder="Search menu" clearable :prefix-icon="Search" />

      <el-popover placement="bottom-end" trigger="hover" width="220">
        <div class="user-card">
          <p class="user-name">{{ $currentUser.userName }}</p>
          <p class="user-tenant">{{ $currentUser.tenantName }}</p>
          <div class="user-roles">
            <el-tag v-for="role in roles" :key="role" size="small" effect="plain">{{ role }}</el-tag>
          </div>
        </div>
        <el-divider class="user-divider" />
        <div class="logout" @click="logout">Logout</div>
        <template #reference>
          <span class="account">
            <span class="avatar">{{ initial }}</span>
            {{ $currentUser.userName }}
            <el-icon><ArrowDown /></el-icon>
          </span>
        </template>
      </el-popover>
    </div>
  </header>
</template>

<script>
import { Search, ArrowDown } from '@element-plus/icons-vue';
import { UserApi } from '../service/user';
import { ROLE_FLAGS } from '../service/permission';

export default {
  name: 'AppHeader',
  inject: ['$currentUser', '$permission', '$bootstrapConfig'],
  setup() {
    return { Search, ArrowDown };
  },
  data() {
    return {
      keyword: '',
      mocked: !!this.$bootstrapConfig.mock
    };
  },
  computed: {
    product() {
      return (this.$bootstrapConfig.product || 'Mini Program Admin').toUpperCase();
    },
    initial() {
      return (this.$currentUser.userName || 'Z').charAt(0).toUpperCase();
    },
    roles() {
      const owned = ROLE_FLAGS.filter(role => this.$permission[role]);
      return owned.length ? owned : ['guest'];
    }
  },
  methods: {
    async logout() {
      try {
        await UserApi.logout();
      } finally {
        this.toLogin();
      }
    },
    toLogin() {
      const login = this.$bootstrapConfig.external && this.$bootstrapConfig.external.login;
      if (login) {
        window.top.location.href = login;
      } else {
        location.reload();
      }
    }
  }
};
</script>

<style lang="scss" scoped>
.app-header {
  height: 64px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  background: #ffffff;
  border-bottom: 1px solid #ededf2;
}

.header-title {
  display: flex;
  align-items: center;
  gap: 10px;

  .product {
    font-size: 15px;
    font-weight: 600;
    color: #1f2430;
    letter-spacing: 0.5px;
  }
}

.header-right {
  display: flex;
  align-items: center;
  gap: 18px;

  .header-search {
    width: 240px;
  }

  .account {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;
    color: #333;
    cursor: pointer;
  }

  .avatar {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: #eef3ff;
    color: #0062ff;
    font-weight: 600;
    line-height: 28px;
    text-align: center;
  }
}

.user-card {
  .user-name {
    margin: 0;
    font-size: 14px;
    font-weight: 600;
    color: #1f2430;
  }

  .user-tenant {
    margin: 4px 0 8px;
    font-size: 12px;
    color: #91919e;
  }

  .user-roles {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
}

.user-divider {
  margin: 12px 0;
}

.logout {
  padding: 4px 8px;
  border-radius: 6px;
  cursor: pointer;
  color: #333;

  &:hover {
    background: #eef3ff;
    color: #0062ff;
  }
}
</style>

<template>
  <div class="sdk">
    <page-header title="Download SDK" description="Integrate the mini program runtime into your host application.">
      <template #extra>
        <span v-if="helpDoc" class="help-link" @click="openHelp">Integration guide</span>
      </template>
    </page-header>

    <el-tabs v-model="activeId">
      <el-tab-pane v-for="platform in sdkList" :key="platform.id" :label="platform.name" :name="platform.id">
        <p class="section-title">Latest version</p>
        <version-card :item="platform.latest" :locale="locale" @download="download" />

        <template v-if="platform.history && platform.history.length">
          <p class="section-title">Historical versions</p>
          <version-card
            v-for="item in platform.history"
            :key="item.versionNum"
            :item="item"
            :locale="locale"
            @download="download"
          />
        </template>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import PageHeader from '../components/page-header.vue';
import VersionCard from './sdk-version-card.vue';

export default {
  name: 'SdkDownload',
  components: { PageHeader, VersionCard },
  inject: ['$bootstrapConfig'],
  data() {
    return {
      sdkList: this.$bootstrapConfig.sdk || [],
      locale: this.$i18n ? this.$i18n.locale : 'en_US',
      helpDoc: this.$bootstrapConfig.external && this.$bootstrapConfig.external.helpDoc,
      activeId: ''
    };
  },
  mounted() {
    this.activeId = (this.sdkList[0] && this.sdkList[0].id) || '';
  },
  methods: {
    download(item) {
      if (item.downloadUrl) {
        window.open(item.downloadUrl);
      } else {
        this.$message.warning('Download link is not configured in config/sdk.json');
      }
    },
    openHelp() {
      window.open(this.helpDoc);
    }
  }
};
</script>

<style lang="scss" scoped>
.sdk {
  width: 100%;
}

.section-title {
  margin: 8px 0 12px;
  font-size: 15px;
  font-weight: 600;
  color: #0062ff;
}

.help-link {
  font-size: 13px;
  color: #333;
  text-decoration: underline;
  cursor: pointer;

  &:hover {
    color: #0062ff;
  }
}
</style>

<template>
  <div class="clamp-text">
    <!-- eslint-disable-next-line vue/no-v-html -- 内容来源为运维维护的 config/sdk.json，非用户输入 -->
    <div ref="content" class="clamp-text-body" :style="bodyStyle" v-html="text"></div>
    <el-icon v-if="overflow" class="clamp-text-toggle" @click="toggle">
      <ArrowUp v-if="expanded" />
      <ArrowDown v-else />
    </el-icon>
  </div>
</template>

<script>
/**
 * 多行文本折叠：超过 maxRows 行时出现展开/收起按钮。
 * 用于 SDK 更新说明这类可能很长的富文本。
 */
export default {
  name: 'ClampText',
  props: {
    text: { type: String, default: '' },
    maxRows: { type: Number, default: 3 }
  },
  data() {
    return {
      overflow: false,
      expanded: false
    };
  },
  computed: {
    bodyStyle() {
      return { '-webkit-line-clamp': this.expanded ? 'unset' : this.maxRows };
    }
  },
  watch: {
    text() {
      this.measure();
    }
  },
  mounted() {
    this.measure();
  },
  methods: {
    toggle() {
      this.expanded = !this.expanded;
    },
    measure() {
      this.$nextTick(() => {
        const el = this.$refs.content;
        this.overflow = !!el && el.scrollHeight > el.offsetHeight;
      });
    }
  }
};
</script>

<style lang="scss" scoped>
.clamp-text {
  display: flex;
  align-items: flex-end;

  &-body {
    flex: 1;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    overflow: hidden;
    line-height: 22px;
  }

  &-toggle {
    margin-left: 6px;
    cursor: pointer;
    color: #0062ff;
  }
}
</style>

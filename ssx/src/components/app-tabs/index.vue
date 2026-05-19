<template>
  <div class="app-tabs">
    <el-tabs v-bind="$attrs">
      <slot></slot>
    </el-tabs>
  </div>
</template>

<style lang="scss" scoped>
.app-tabs {
  height: 100%;
  :deep(.el-tabs) {
    height: 100%;
  }
  :deep(.el-tabs__nav-wrap)::after {
    display: none;
  }
  :deep(.el-tabs__item) {
    font-size: 18px;
  }
  :deep(.el-tabs__content) {
    height: calc(100% - 55px);
  }
  :deep(.el-tab-pane) {
    height: 100%;
  }
}
</style>

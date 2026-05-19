<template>
  <div class="app-dropdown">
    <el-dropdown v-bind="$attrs">
      <div class="title">
        <slot>{{ title }}</slot>
        <el-icon class="icon" v-if="useIcon"><CaretBottom /></el-icon>
      </div>
      <template #dropdown>
        <div class="dropdown">
          <slot name="dropdown"></slot>
        </div>
      </template>
    </el-dropdown>
  </div>
</template>

<script setup>
const props = defineProps({
  title: {
    type: String,
    default: ""
  },
  useIcon: {
    type: Boolean,
    default: true
  }
});
</script>

<style lang="scss" scoped>
.app-dropdown {
  display: flex;
  align-items: center;
  cursor: pointer;
  .title {
    color: rgb(27, 35, 55);
    .icon {
      margin-left: 4px;
    }
  }
  .title:focus-visible {
    outline: none;
  }
}

.dropdown {
  padding: 10px;
}
</style>

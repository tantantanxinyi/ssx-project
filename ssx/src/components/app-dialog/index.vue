<template>
  <el-dialog
    v-bind="$attrs"
    class="app-dialog"
    :class="cls"
    :close-on-click-modal="false"
    :style="style"
  >
    <template #header v-if="$slots.header">
      <slot name="header"></slot>
    </template>
    <slot></slot>
    <template #footer v-if="$slots.footer">
      <slot name="footer"></slot>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed } from "vue";
const props = defineProps({
  usePadding: {
    type: Boolean,
    default: true
  },
  borderRadius: {
    type: String,
    default: "20px"
  },
  center: {
    type: Boolean,
    default: false
  }
});

const style = computed(() => {
  return {
    borderRadius: props.borderRadius
  };
});

const cls = computed(() => {
  let cls = [];
  if (props.usePadding) {
    cls.push("use-padding");
  }
  if (props.center) {
    cls.push("center");
  }
  return cls;
});
</script>

<style lang="scss">
.app-dialog {
  &.use-padding {
    padding: 20px 40px;
  }
  &.center {
    left: 50%;
    top: 50%;
    transform: translate(-50%, -70%);
    margin: 0px !important;
  }
}
</style>

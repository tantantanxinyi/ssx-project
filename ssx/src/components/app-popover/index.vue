<template>
  <el-popover
    v-model:visible="visible"
    trigger="manual"
    placement="bottom"
    popper-class="app-popover"
    show-arrow
    :popper-style="{ minWidth: 'fit-content', ...popperStyle }"
  >
    <slot></slot>
    <template #reference>
      <span class="app-popover-label" @click="open">
        <slot name="label"></slot>
      </span>
    </template>
  </el-popover>
</template>
<script setup>
import { computed, ref } from "vue";

const props = defineProps({
  popperStyle: {
    type: Object,
    default: () => {}
  },
  disabled: {
    type: Boolean,
    default: false
  }
});

/**是否显示 */
const visible = ref(false);

/**
 * 打开pop
 */
const open = () => {
  if (props.disabled) {
    return;
  }
  visible.value = !visible.value;
};

const close = () => {
  visible.value = false;
};

defineExpose({ close });
</script>
<style scoped lang="scss">
.app-popover-label {
  cursor: pointer;
  font-size: 16px;
  i {
    top: 2px;
  }
}
</style>

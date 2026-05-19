<template>
  <div class="circle-count">
    <div class="count">{{ percentage }}%</div>
    <el-progress
      type="circle"
      :percentage="percentage"
      :width="width"
      :stroke-width="strokeWidth"
      :show-text="false"
      :color="color"
      :style="style"
    />
  </div>
</template>

<script setup>
import { computed } from "vue";
const props = defineProps({
  percentage: {
    type: Number,
    default: 0
  },
  bgColor: {
    type: String,
    default: "#F5F5F5"
  },
  color: {
    type: String,
    default: "var(--el-color-primary)"
  },
  width: {
    type: Number,
    default: 30
  },
  strokeWidth: {
    type: Number,
    default: 3
  }
});

const style = computed(() => {
  return {
    "--bgColor": props.bgColor
  };
});
</script>

<style scoped lang="scss">
:deep(.el-progress) {
  --el-fill-color-light: var(--bgColor);
}

.circle-count {
  display: flex;
  align-items: center;
  justify-content: center;
  .count {
    width: 74px;
    text-align: right;
    padding-right: 4px;
  }
}
</style>

<template>
  <app-panel title="诉求量趋势图" @resize="handleResize">
    <template #top-right>
      <slot name="top-right"></slot>
    </template>
    <div :style="{ height: height }">
      <app-echarts-line v-bind="$attrs" v-show="!loading" ref="chartRef" />
      <app-loading v-if="loading" height="100%" />
    </div>
  </app-panel>
</template>

<script setup>
import { ref } from "vue";
const props = defineProps({
  height: {
    type: String,
    default: "300px"
  },
  loading: {
    type: Boolean,
    default: false
  }
});
const chartRef = ref();

const handleResize = () => {
  if (chartRef.value) {
    chartRef.value.resize();
  }
};
</script>

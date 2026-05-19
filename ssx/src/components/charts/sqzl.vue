<template>
  <app-chart-panel title="诉求总量" :loading="loading">
    <div class="chart-core">
      <div class="chart-core-inner" ref="chartRef">
        <div class="count">{{ data.count }}</div>
        <div class="ratio">
          <Ratio :ratio="data.ratio" />
          <Ratio :ratio="data.yoyRatio" text="同比" />
        </div>
      </div>
    </div>
  </app-chart-panel>
</template>

<script setup>
import { watch, ref, nextTick } from "vue";
import Ratio from "./ratio.vue";
import { getData } from "@/hooks/useChartData";
import { useChannelChange } from "@/hooks/useChannelChange";
const emit = defineEmits(["ready"]);
const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  },
  requestFn: {
    type: Function,
    required: true
  }
});

const data = ref({});
const chartRef = ref();
const loading = ref(false);
const init = () => {
  if (!props.params?.labels) {
    return;
  }
  if (typeof props.requestFn !== "function") {
    return;
  }
  loading.value = true;
  props.requestFn(props.params).then((res) => {
    data.value = res.data;
    loading.value = false;
    nextTick(() => {
      emit("ready");
    });
  });
};

watch(
  () => props.params,
  () => {
    init();
  },
  {
    deep: true,
    immediate: true
  }
);

useChannelChange(init);
const getChartInfo = (includeImage = true) => {
  if (includeImage) {
    return getData(chartRef, data);
  } else {
    return data.value;
  }
};

defineExpose({
  getChartInfo
});
</script>

<style lang="scss" scoped>
.chart-core {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  &-inner {
    width: calc(100% - 60px);
    padding: 12px 10px;
    background-color: #e8f6ff;
    border-radius: 5px;
    .count {
      font-size: 42px;
      line-height: 60px;
      height: 60px;
      color: #3374eb;
      font-weight: bold;
      text-align: center;
    }
    .ratio {
      text-align: center;
    }
  }
}
</style>

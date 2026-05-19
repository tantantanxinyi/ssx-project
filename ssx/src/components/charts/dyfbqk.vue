<template>
  <app-chart-panel
    title="地域分布情况"
    @resize="handleResize"
    :loading="loading"
  >
    <app-echarts-map
      :area-code="areaCode"
      :data="data"
      valueKey="countInt"
      showKey="count"
      ref="chartRef2"
    />
    <app-echarts-map
      :area-code="areaCode"
      :data="data"
      valueKey="countInt"
      showKey="count"
      ref="chartRef"
      width="600px"
      height="300px"
    />
  </app-chart-panel>
</template>

<script setup>
import { getRatioDy } from "@/api/sjtj";
import { watch, ref, nextTick } from "vue";
import { getData } from "@/hooks/useChartData";

import { useChannelChange } from "@/hooks/useChannelChange";
const emit = defineEmits(["ready"]);
const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  },
  areaCode: {
    type: [String, Number],
    required: true
  }
});

const data = ref([]);
const chartRef = ref();
const chartRef2 = ref();
const loading = ref(false);
const handleResize = () => {
  chartRef.value.resize();
  chartRef2.value.resize();
};

const init = () => {
  if (!props.params?.labels) {
    return;
  }
  loading.value = true;
  getRatioDy(props.params).then((res) => {
    data.value = res.data;
    loading.value = false;
    nextTick(() => {
      emit("ready");
      handleResize();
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
    return getData(chartRef, data, true);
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
}
</style>

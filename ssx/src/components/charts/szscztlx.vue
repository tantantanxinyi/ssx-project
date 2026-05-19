<template>
  <app-chart-panel
    title="所在市场主体类型"
    @resize="handleResize"
    :loading="loading"
  >
    <app-echarts-pie :data="data" ref="chartRef2" />
    <app-echarts-pie :data="data" ref="chartRef" width="600px" height="300px" />
    <app-empty v-if="!data.length" absolute />
  </app-chart-panel>
</template>

<script setup>
import { getSzscztlxList } from "@/api/sjtj";
import { watch, ref, nextTick } from "vue";
import { getData } from "@/hooks/useChartData";
import { useChannelChange } from "@/hooks/useChannelChange";
const emit = defineEmits(["ready"]);
const props = defineProps({
  params: {
    type: Object,
    default: () => {}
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
  getSzscztlxList(props.params).then((res) => {
    data.value = res.data.map((item) => {
      return {
        ...item,
        name: item.name,
        value: item.countInt
      };
    });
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

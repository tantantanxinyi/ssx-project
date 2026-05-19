<template>
  <app-chart-panel title="办税渠道TOP5" :loading="loading">
    <app-track-bar
      :data="data"
      nameKey="name"
      countKey="countInt"
      widthKey="ratio"
    />
    <app-track-bar
      :data="data"
      nameKey="name"
      countKey="countInt"
      widthKey="ratio"
      ref="chartRef"
      size="large"
    />
    <app-empty v-if="!data.length" absolute />
  </app-chart-panel>
</template>

<script setup>
import { getBsqdList } from "@/api/sjtj";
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
const loading = ref(false);
const init = () => {
  if (!props.params?.labels) {
    return;
  }
  loading.value = true;
  getBsqdList(props.params).then((res) => {
    data.value = res.data.slice(0, 5);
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
}
</style>

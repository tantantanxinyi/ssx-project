<template>
  <app-panel
    title="投诉渠道"
    @resize="handleResize"
    :loading="loading"
    :empty="!data.length"
    trigger="v-show"
  >
    <div class="h-[240px]">
      <app-echarts-bar
        v-show="data.length"
        :data="data"
        ref="chartRef"
        :axisLabelRotate="30"
        :barWidth="20"
        color="#28C8B2"
        boundaryGap
      />
    </div>
  </app-panel>
</template>

<script setup>
import { toRefs, ref, watch } from "vue";
import { groupSourceChannel } from "@/api/tssj";

const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  }
});

const { params } = toRefs(props);

const chartRef = ref();
const data = ref([]);
const loading = ref(false);

const handleResize = () => {
  chartRef.value.resize();
};

const getChartData = () => {
  if (!params.value.labels || !params.value.labels.length) {
    data.value = [];
    return;
  }
  loading.value = true;
  groupSourceChannel(params.value).then((res) => {
    data.value = res.data;
    loading.value = false;
  });
};

watch(
  () => params.value,
  () => {
    getChartData();
  },
  { deep: true }
);
</script>

<style lang="scss" scoped></style>

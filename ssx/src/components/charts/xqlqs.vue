<template>
  <app-date-line-panel
    :panelProps="panelProps"
    height="186px"
    symbol-type="none"
    x-key="name"
    y-key="countInt"
    :data="data"
    :useDateChange="useDateChange"
    ref="chartRef"
    useTypeChange
    @resize="handleResize"
    title-padding="10px 10px 0 10px"
    title-height="34px"
    :boundaryGap="true"
  >
    <template #title>
      <div class="text-[16px]">诉求量趋势图</div>
    </template>
  </app-date-line-panel>
</template>

<script setup>
import { watch, ref, nextTick, computed } from "vue";
import { getData } from "@/hooks/useChartData";
import { useChannelChange } from "@/hooks/useChannelChange";
const emit = defineEmits(["ready"]);
const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  },
  useDateChange: {
    type: Boolean,
    default: true
  },
  requestFn: {
    type: Function,
    required: true
  }
});

const data = ref([]);
const chartRef = ref();
const loading = ref(false);

const panelProps = computed(() => ({
  loading: loading.value,
  useBoldTitle: false,
  shadow: true
}));

const handleResize = () => {
  chartRef.value && chartRef.value.resize();
};

const init = () => {
  if (!props.params?.labels) {
    return;
  }
  if (typeof props.requestFn !== "function") {
    return;
  }
  loading.value = true;
  props.requestFn(props.params).then((res) => {
    loading.value = false;
    nextTick(() => {
      data.value = [
        {
          name: "诉求量",
          data: res.data
        }
      ];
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
    return getData(chartRef.value.getChartRef(), data, true);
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

::v-deep(.app-panel-title) {
  margin-bottom: 0;
}
</style>

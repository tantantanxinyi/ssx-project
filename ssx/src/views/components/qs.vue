<template>
  <app-date-line-panel
    :data="data"
    :panel-props="{
      title: title,
      loading: loading,
      empty: !data.length,
      trigger: 'v-show'
    }"
    :grid="grid"
    :colorList="colorList"
    showLegend
    ref="chartRef"
    :x-key="xKey"
    :y-key="yKey"
    useDateChange
    @resize="handleResize"
  >
  </app-date-line-panel>
</template>
<script setup>
import { toRefs, ref, watch } from "vue";
import { getColorWithAlpha } from "@/utils";
const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  },
  title: {
    type: String,
    required: true
  },
  types: {
    type: Array,
    default: () => []
  },
  colorMap: {
    type: Object,
    default: () => {}
  },
  requestFn: {
    type: Function,
    required: true
  },
  requestConvert: {
    type: Function
  },
  requestAnyWay: {
    type: Boolean,
    default: false
  },
  grid: {
    type: Object,
    default: () => {
      return {
        top: "30%"
      };
    }
  },
  xKey: {
    type: String,
    default: "name"
  },
  yKey: {
    type: String,
    default: "countInt"
  }
});

const { params } = toRefs(props);
const chartRef = ref();
const data = ref([]);
const loading = ref(false);
const colorList = ref([]);

const sortData = (data) => {
  let result = {};
  props.types.forEach((name) => {
    data[name] && (result[name] = data[name]);
  });
  return result;
};

const getChartData = () => {
  if (
    (!params.value.labels || !params.value.labels.length) &&
    props.requestAnyWay
  ) {
    data.value = [];
    return;
  }
  loading.value = true;
  props.requestFn(params.value).then((res) => {
    loading.value = false;
    let result = res.data;
    if (!result || Object.keys(result).length === 0) {
      data.value = [];
      return;
    }
    if (props.requestConvert) {
      result = props.requestConvert(result);
    }
    let sortedData = sortData(result);
    handleData(sortedData);
  });
};
const handleData = (value) => {
  let legend = Object.keys(value);
  if (!legend.length) {
    return;
  }
  colorList.value = [];
  let chartData = [];
  legend.forEach((type) => {
    let baseColor = props.colorMap[type];
    let color1 = getColorWithAlpha(baseColor, 0.4);
    let color2 = getColorWithAlpha(baseColor, 0.1);
    chartData.push({
      data: value[type],
      name: type
    });
    colorList.value.push({
      color: props.colorMap[type],
      barColor: [color1, color2]
    });
  });
  data.value = chartData;
};

const getData = () => {
  return data.value;
};

const handleResize = () => {
  if (!chartRef.value) {
    return;
  }
  chartRef.value.resize();
};

watch(
  () => params.value,
  (val) => {
    if (val.startTime && val.endTime) {
      data.value = [];
      getChartData();
    }
  },
  { deep: true, immediate: true }
);

defineExpose({
  getData
});
</script>

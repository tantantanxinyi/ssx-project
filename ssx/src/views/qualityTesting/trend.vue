<template>
  <app-date-line-panel
    :data="data"
    :panel-props="{
      title: title,
      titleHeight: '24px',
      loading: loading,
      empty: !data.length,
      trigger: 'v-show'
    }"
    :grid="grid"
    :colorList="colorList"
    useDateChange
    showLegend
    ref="chartRef"
    x-key="name"
    y-key="countInt"
    @resize="handleResize"
  >
  </app-date-line-panel>
</template>

<script setup>
import { ref } from "vue";
const props = defineProps({
  data: {
    type: Object,
    default: () => []
  },
  loading: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: ""
  }
});

const chartRef = ref();
const grid = {
  left: "5%",
  right: "5%",
  top: "30%",
  bottom: "5%",
  containLabel: true
};
const getImage = () => {
  if (!chartRef.value) return;
  return chartRef.value.getImage();
};

const handleResize = () => {
  if (chartRef.value) {
    chartRef.value.resize();
  }
};

const colorList = [
  {
    color: "#00BBDA",
    barColor: ["rgba(0, 187, 218, 0.2)", "rgba(0, 187, 218, 0)"]
  },
  {
    color: "#6AACFC",
    barColor: ["rgba(119, 196, 255, 0.50)", "rgba(119, 196, 255, 0)"]
  },
  {
    color: "#8271FF",
    barColor: ["rgba(130, 113, 255, 0.2)", "rgba(130, 113, 255, 0)"]
  },
  {
    color: "#FF9F00",
    barColor: ["rgba(255, 173, 33, 0.2)", "rgba(255, 173, 33, 0)"]
  },
  {
    color: "#FF524D",
    barColor: ["rgba(255,111,106, 0.2)", "rgba(255,111,106, 0)"]
  },
  {
    color: "#555FFF",
    barColor: ["rgba(124,131,255, 0.2)", "rgba(124,131,255, 0)"]
  },
  {
    color: "#03BC95",
    barColor: ["rgba(0,224,178, 0.2)", "rgba(0,224,178, 0)"]
  },
  {
    color: "#93CA6D",
    barColor: ["rgba(147,202,109, 0.2)", "rgba(147,202,109, 0)"]
  }
];

const resize = () => {
  if (chartRef.value) {
    chartRef.value.resize();
  }
};

defineExpose({
  getImage,
  resize
});
</script>

<style lang="scss" scoped>
.trend-chart {
  height: 100%;

  &-core {
    width: 100%;
    height: 100%;
    padding: 0 10px;
  }
}
</style>

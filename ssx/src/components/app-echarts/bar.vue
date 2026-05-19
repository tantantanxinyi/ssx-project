<template>
  <div :style="style">
    <div class="app-echarts-pie" ref="chartRef"></div>
  </div>
</template>

<script setup>
import { watch, onBeforeUnmount, ref, nextTick, computed } from "vue";
import * as echarts from "echarts";
import { isMonth, isHalfMonth } from "@/utils";
const props = defineProps({
  data: {
    type: Array,
    default: () => []
  },
  xKey: {
    type: String,
    default: "name"
  },
  yKey: {
    type: String,
    default: "count"
  },
  showLegend: {
    type: Boolean,
    default: false
  },
  animation: {
    type: Boolean,
    default: false
  },
  barWidth: {
    type: Number,
    default: 12
  },
  axisLabelRotate: {
    type: Number,
    default: 0
  },
  color: {
    type: [String, Array],
    default: () => ["#3374eb", "#33d9eb"]
  },
  grid: {
    type: Object
  },
  width: {
    type: String,
    default: "100%"
  },
  height: {
    type: String,
    default: "100%"
  },
  interval: {
    type: Number,
    default: 0
  },
  useMonthLabelColor: {
    type: Boolean,
    default: false
  },
  boundaryGap: {
    type: Boolean,
    default: false
  }
});

let myChart = null;

const chartRef = ref();
const monthLabelColors = ["#C13F33", "#48A2F7", "#1AF07E"];
let monthLabelIndex = -1;
const emit = defineEmits(["click", "chart-click"]);

const style = computed(() => {
  return {
    width: props.width,
    height: props.height
  };
});

const isUseTypeChange = computed(() => {
  const first = props.data?.[0];
  return first && typeof first === "object" && Array.isArray(first.data);
});

const hasMonth = computed(() => {
  if (!props.data || !props.data.length) {
    return false;
  }
  let name;
  if (isUseTypeChange.value) {
    name = props.data[0]?.data?.[0]?.[props.xKey];
  } else {
    name = props.data[0]?.[props.xKey];
  }
  return isMonth(name) || isHalfMonth(name);
});

const legendStyle = computed(() => {
  if (props.showLegend) {
    return {
      legendTop: "10px",
      gridTop: "20%"
    };
  } else {
    return {
      legendTop: 0,
      gridTop: "10%"
    };
  }
});

const defaultGrid = {
  left: "5%",
  right: "5%",
  top: legendStyle.value.gridTop,
  bottom: "5%",
  containLabel: true
};

const getSingleColor = () => {
  if (Array.isArray(props.color)) {
    return props.color[0];
  }
  return props.color;
};

const createChart = () => {
  if (myChart) {
    myChart.dispose();
  }
  myChart = echarts.init(chartRef.value);
  if (!props.data.length) {
    return;
  }
  const xAxisData = isUseTypeChange.value
    ? props.data[0]?.data?.map((item) => item[props.xKey]) || []
    : props.data.map((item) => item[props.xKey]);

  const options = {
    animation: props.animation,
    legend: {
      show: props.showLegend,
      top: legendStyle.value.legendTop,
      icon: "rect",
      itemHeight: 12,
      itemWidth: 24,
      textStyle: {
        padding: [4, 0, 0, 0],
        rich: {}
      }
    },
    grid: Object.assign({}, defaultGrid, props.grid),
    tooltip: {
      show: true,
      trigger: "axis"
    },
    xAxis: {
      type: "category",
      boundaryGap: props.boundaryGap,
      data: xAxisData,
      axisTick: { show: false },
      axisLine: { show: false },
      axisLabel: {
        rotate: props.axisLabelRotate,
        fontSize: 12,
        color: (value) => {
          if (
            hasMonth.value &&
            props.useMonthLabelColor &&
            (isMonth(value) || isHalfMonth(value))
          ) {
            monthLabelIndex += 1;
            console.log(
              monthLabelColors[monthLabelIndex % monthLabelColors.length]
            );
            return monthLabelColors[monthLabelIndex % monthLabelColors.length];
          } else {
            return "#808792";
          }
        },
        formatter: function (value) {
          if (value.length <= 11) {
            return value;
          } else {
            const half = Math.ceil(value.length / 2);
            return value.slice(0, half) + "\n" + value.slice(half);
          }
        }
      }
    },
    yAxis: {
      type: "value",
      axisTick: { show: false },
      splitLine: isUseTypeChange.value
        ? {
            show: true,
            lineStyle: {
              color: "#CBD2DD",
              cap: "round",
              type: "dashed"
            }
          }
        : {},
      axisLabel: {
        color: "#808792",
        fontSize: 12
      }
    },
    series: isUseTypeChange.value
      ? props.data.map((i) => {
          let color = i.color || getSingleColor();
          return {
            name: i.name,
            data: (i.data || []).map((item) => item[props.yKey]),
            barWidth: props.barWidth,
            type: "bar",
            itemStyle: {
              borderRadius: [10, 10, 10, 10],
              color: color
            }
          };
        })
      : [
          {
            data: props.data.map((item) => item[props.yKey]),
            barWidth: props.barWidth,
            type: "bar",
            itemStyle: {
              borderRadius: [10, 10, 10, 10],
              color: getSingleColor()
            }
          }
        ]
  };
  myChart.setOption(options);
  myChart.off("click").on("click", (...args) => {
    emit("click", ...args);
    emit("chart-click", ...args);
  });
};

const resize = () => {
  myChart && myChart.resize();
};

const getImage = () => {
  if (!props.data.length) {
    return;
  }
  return myChart.getDataURL({
    type: "png",
    pixeRatio: 1
  });
};

watch(
  () => props.data,
  () => {
    nextTick(() => {
      createChart();
    });
  },
  {
    deep: true,
    immediate: true
  }
);

onBeforeUnmount(() => {
  myChart = null;
});

defineExpose({
  resize,
  getImage
});
</script>

<style lang="scss" scoped>
.app-echarts-pie {
  width: 100%;
  height: 100%;
}
</style>

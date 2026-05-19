<template>
  <div :style="style">
    <div class="app-echarts-line" ref="chartRef"></div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, toRefs, watch, ref, nextTick } from "vue";
import * as echarts from "echarts";
import { getLinearBarColor, isMonth, isHalfMonth } from "@/utils";
const props = defineProps({
  data: {
    type: Array,
    default: () => []
  },
  xKey: {
    type: String,
    default: "date"
  },
  yKey: {
    type: String,
    default: "count"
  },
  showLegend: {
    type: Boolean,
    default: false
  },
  interval: {
    type: Number,
    default: 0
  },
  hideOverlap: {
    type: Boolean,
    default: true
  },
  axisLabelRotate: {
    type: Number,
    default: 0
  },
  symbolType: {
    type: String,
    default: "circle"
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
  useMonthLabelColor: {
    type: Boolean,
    default: false
  }
});

const { data, xKey, yKey, showLegend } = toRefs(props);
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

const legendStyle = computed(() => {
  if (showLegend.value) {
    return {
      legendTop: "10px",
      gridTop: "20%"
    };
  } else {
    return {
      legendTop: 0,
      gridTop: "15%"
    };
  }
});

const hasMonth = computed(() => {
  if (!props.data.length) {
    return false;
  }
  const name = props.data[0].data[0][xKey.value];
  return isMonth(name) || isHalfMonth(name);
});

// 不要用ref  resize会报错
let myChart = null;
let lastClickEmitTime = 0;
const defaultGrid = {
  left: "30px",
  right: "50px",
  top: legendStyle.value.gridTop,
  bottom: "5%",
  containLabel: true
};
const defaultBarColor = ["rgba(73,158,237,0.00)", "rgba(73,158,237,0.6)"];

const createChart = (data) => {
  lastClickEmitTime = 0;
  const options = {
    legend: {
      show: showLegend.value,
      data: props.data.map((item) => item.name),
      icon: "rect",
      top: legendStyle.value.legendTop,
      itemHeight: 12,
      itemWidth: 24,
      //以下修复 图标和文本不在一行的问题
      textStyle: {
        padding: [4, 0, 0, 0],
        rich: {}
      }
    },
    animation: false,
    grid: Object.assign({}, defaultGrid, props.grid),
    tooltip: {
      show: true,
      trigger: "axis"
    },
    xAxis: {
      type: "category",
      boundaryGap: false,
      axisTick: { show: false },
      axisLine: { show: false },
      axisLabel: {
        show: true,
        showMaxLabel: true,
        rotate: props.axisLabelRotate,
        //interval: props.interval,
        hideOverlap: false,
        color: (value) => {
          if (
            hasMonth.value &&
            props.useMonthLabelColor &&
            (isMonth(value) || isHalfMonth(value))
          ) {
            monthLabelIndex += 1;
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
      },
      data: []
    },
    yAxis: {
      type: "value",
      splitLine: {
        show: true,
        lineStyle: {
          color: "#CBD2DD",
          cap: "round",
          type: "dashed"
        }
      },
      axisLabel: {
        color: "#808792",
        fontSize: "12px"
      }
    },
    series: []
  };
  if (myChart) {
    myChart.dispose();
  }
  myChart = echarts.init(chartRef.value);
  if (!data.length) {
    return;
  }

  //legend
  let legend = data.map((item) => {
    return item.name;
  });
  options.legend.data = legend;

  //X轴
  let firstItem = data[0];

  let firstRow = firstItem.data;
  options.xAxis.data = firstRow.map((item) => {
    return item[xKey.value];
  });

  //Y轴
  let series = [];
  data.forEach((item) => {
    let name = item.name;
    let color = item.color || "#3374EB";
    let barColor = item.barColor || defaultBarColor;
    let markPoint = item.markPoint;
    let rowData = item.data.map((item) => {
      return item[yKey.value];
    });
    let serie = {
      name: name,
      data: rowData,
      type: "line",
      smooth: true,
      symbol: props.symbolType,
      lineStyle: {
        color: color
      },
      itemStyle: {
        color: color
      },
      areaStyle: {
        color: getLinearBarColor(barColor[0], barColor[1])
      }
    };
    if (markPoint && markPoint.length) {
      serie.markPoint = {
        data: markPoint,
        label: {
          show: false // 不显示标记点的值
        }
      };
    }
    series.push(serie);
  });
  options.series = series;
  myChart.setOption(options);
  myChart.on("click", (...args) => {
    lastClickEmitTime = Date.now();
    emit("click", ...args);
    emit("chart-click", ...args);
  });
  myChart.getZr().on("click", (zrEvent) => {
    if (Date.now() - lastClickEmitTime < 80) {
      return;
    }
    const pointInPixel = [zrEvent.offsetX, zrEvent.offsetY];
    if (!myChart.containPixel("grid", pointInPixel)) {
      return;
    }
    const option = myChart.getOption();
    const xAxisData = option?.xAxis?.[0]?.data || [];
    if (!xAxisData.length) {
      return;
    }
    const xIndex = myChart.convertFromPixel(
      { seriesIndex: 0 },
      pointInPixel
    )?.[0];
    const dataIndex = Math.max(
      0,
      Math.min(xAxisData.length - 1, Math.round(Number(xIndex) || 0))
    );
    const seriesName = option?.series?.[0]?.name;
    const value = option?.series?.[0]?.data?.[dataIndex];
    const name = xAxisData[dataIndex];
    const raw =
      Array.isArray(data) && data[0] && Array.isArray(data[0].data)
        ? data[0].data[dataIndex]
        : undefined;
    const params = {
      componentType: "series",
      seriesType: "line",
      seriesIndex: 0,
      seriesName,
      name,
      dataIndex,
      data: value,
      value,
      event: zrEvent?.event,
      raw
    };
    emit("click", params);
    emit("chart-click", params);
  });
};

const resize = () => {
  monthLabelIndex = -1;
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
      monthLabelIndex = -1;
      createChart(data.value);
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
.app-echarts-line {
  width: 100%;
  height: 100%;
}
</style>

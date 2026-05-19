<template>
  <app-panel title="数据概览" :use-bg="false">
    <div class="flex" v-if="!loading">
      <div class="left w-[400px] flex-shrink-0">
        <div class="w-full h-[100px] bg bg-1 mb-[20px]">
          <div class="name">用户访问量</div>
          <div class="value">{{ visitedCount.toFormat() }}</div>
        </div>
        <div class="w-full h-[100px] bg bg-2">
          <div class="name">用户使用量</div>
          <div class="value">{{ usedCount.toFormat() }}</div>
        </div>
      </div>
      <div class="right flex-1 rounded-[20px] bg-white ml-[40px]">
        <div
          ref="chartRef"
          class="w-full h-full"
          v-if="data.length && !loading"
        ></div>
        <app-empty v-else />
      </div>
    </div>
  </app-panel>
</template>

<script setup>
import { nextTick, onMounted, ref, toRefs, watch, onUnmounted } from "vue";
import * as echarts from "echarts";
import { getLinearBarColor } from "@/utils";
const chartRef = ref();
const props = defineProps({
  visitedCount: {
    type: Number,
    default: 0
  },
  usedCount: {
    type: Number,
    default: 0
  },
  data: {
    type: Array,
    default: () => []
  },
  loading: {
    type: Boolean,
    default: true
  }
});

const { visitedCount, usedCount, data } = toRefs(props);
const defaultBarColor = ["rgba(73,158,237,0.00)", "rgba(73,158,237,0.6)"];
const colors = ["#73AAFF", "#28C8B2"];
const names = ["用户访问量", "用户使用量"];
let myChart = null;

const createChart = () => {
  myChart = echarts.init(chartRef.value);
  const barWidth = data.value.length > 10 ? 20 : 40;
  const option = {
    title: {
      text: "用户访问量和使用量",
      show: false
    },
    legend: {
      data: names,
      top: 10,
      textStyle: {
        padding: [4, 0, 0, 0],
        rich: {}
      }
    },
    grid: [
      {
        top: 50,
        left: 50,
        right: 50,
        bottom: 30
      }
    ],
    tooltip: {
      trigger: "axis",
      axisPointer: {
        type: "shadow"
      }
    },
    xAxis: [
      {
        data: data.value.map((item) => item.name),
        axisLine: {
          show: false
        },
        axisTick: {
          show: false
        },
        gridIndex: 0
      }
    ],
    yAxis: [
      {
        name: "用户使用量",
        type: "value",
        scale: true,
        position: "left",
        axisLine: { show: true },
        axisTick: { show: true },
        splitLine: { show: true },
        gridIndex: 0
      },
      {
        name: "用户访问量",
        type: "value",
        scale: false,
        position: "right",
        axisLine: { show: true },
        axisTick: { show: true },
        splitLine: { show: false },
        gridIndex: 0,
        interval: 10
      }
    ],
    series: [
      {
        name: names[0],
        type: "line",
        data: data.value.map((item) => item.value[0]),
        smooth: true,
        symbol: "circle",
        lineStyle: {
          color: colors[0]
        },
        itemStyle: {
          color: colors[0]
        },
        areaStyle: {
          color: getLinearBarColor(defaultBarColor[0], defaultBarColor[1])
        },
        yAxisIndex: 1,
        xAxisIndex: 0
      },
      {
        name: names[1],
        type: "bar",
        data: data.value.map((item) => item.value[1]),
        color: colors[1],
        barWidth: barWidth,
        yAxisIndex: 0,
        xAxisIndex: 0
      }
    ]
  };
  myChart.setOption(option);
};

const resize = () => {
  myChart && myChart.resize();
};

onMounted(() => {
  window.addEventListener("resize", resize);
});
onUnmounted(() => {
  window.removeEventListener("resize", resize);
});

watch(
  () => [props.data, props.loading],
  () => {
    if (props.data.length && !props.loading) {
      nextTick(() => {
        createChart();
      });
    }
  },
  {
    immediate: true
  }
);
</script>

<style lang="scss" scoped>
.count-list {
  display: flex;
  justify-content: space-between;
  .count-item {
    width: calc(50% - 10px);
    display: flex;
    flex-direction: column;
    align-items: center;
    color: #fff;
    .title {
      font-size: 18px;
      height: 40px;
      line-height: 60px;
      font-weight: bold;
    }
    .count {
      font-size: 24px;
      height: 60px;
      line-height: 60px;
      font-weight: bold;
    }
  }
}

.bg {
  background-size: auto 100%;
  background-position: right center;
  background-repeat: no-repeat;
  padding: 15px 0 15px 30px;
  background-color: #fff;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0px 0px 6px 0px rgba(51, 116, 235, 0.15);
  &.bg-1 {
    background-image: url("@/assets/images/overview/user_1.png");
  }
  &.bg-2 {
    background-image: url("@/assets/images/overview/user_2.png");
  }
  .name {
    font-size: 16px;
    line-height: 24px;
    margin-top: 10px;
  }
  .value {
    font-size: 24px;
    color: #3374eb;
    font-weight: bold;
  }
}
</style>

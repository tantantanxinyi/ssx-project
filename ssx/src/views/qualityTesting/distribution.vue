<template>
  <app-panel title="违规情况分布" @resize="handleResize">
    <div class="distribution-container">
      <div class="chart" ref="chartRef" v-if="titles.length"></div>
      <div class="distribution-titles" v-if="titles.length">
        <div class="distribution-titles-warpper" :style="style">
          <div class="distribution-titles-core" :style="style2">
            <div v-for="(title, index) in titles" :key="index">{{ title }}</div>
          </div>
        </div>
      </div>
      <app-empty v-else />
    </div>
  </app-panel>
</template>

<script setup>
import { watch, ref, computed, nextTick } from "vue";
import * as echarts from "echarts";
import { groupNegativeCaseNameApi } from "@/api/znzj";

const props = defineProps({
  params: {
    type: Object,
    required: true
  },
  totalCount: {
    type: Number,
    default: 0
  },
  illegalCount: {
    type: Number,
    default: 0
  }
});

const chartRef = ref();
let myChart = null;
const defaultGrid = {
  left: "5%",
  right: "5%",
  top: "35%",
  bottom: "10%",
  containLabel: true
};

const titles = ref([]);
const barWidth = 50;
const barGap = "100%";
const maxCount = ref(0);

const style = computed(() => {
  return {
    marginLeft:
      maxCount.value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",").length *
        6 +
      12 +
      "px"
  };
});

const style2 = computed(() => {
  return {
    width: titles.value.length * 100 + "px"
  };
});

const init = async () => {
  const p1 = Object.assign({}, props.params, {
    negativeCaseType: ["服务言行类"]
  });
  const p2 = Object.assign({}, props.params, {
    negativeCaseType: ["服务质效类"]
  });
  const { data: data1 } = await groupNegativeCaseNameApi(p1);
  const { data: data2 } = await groupNegativeCaseNameApi(p2);
  let maxCount1 = 0;
  let maxCount2 = 0;
  titles.value = [];
  const data1List = data1.map((item) => {
    maxCount1 += item.countInt;
    return {
      name: item.name,
      type: "bar",
      stack: "服务言行类",
      data: [item.countInt],
      barWidth: barWidth,
      barGap: barGap
    };
  });
  if (data1List.length) {
    titles.value.push("服务言行");
  }

  const data2List = data2.map((item) => {
    maxCount2 += item.countInt;
    return {
      name: item.name,
      type: "bar",
      stack: "服务质效类",
      data: [item.countInt],
      barWidth: barWidth,
      barGap: barGap
    };
  });
  if (data2List.length) {
    titles.value.push("服务质效");
  }
  if (!titles.value.length) {
    return;
  }
  maxCount.value = Math.max(maxCount1, maxCount2);
  const series = [...data1List, ...data2List];
  nextTick(() => {
    initCharts(series);
  });
};

const initCharts = (series) => {
  if (myChart) {
    myChart.dispose();
  }
  myChart = echarts.init(chartRef.value);
  const options = {
    animation: props.animation,
    legend: {
      selectedMode: false,
      triggerEvent: true,
      textStyle: {
        color: "#323841",
        fontSize: 12
      },
      itemWidth: 15,
      itemHeight: 15,
      x: "center",
      top: 10
    },
    grid: defaultGrid,
    tooltip: {
      show: true,
      trigger: "axis"
    },
    xAxis: [
      {
        type: "category",
        data: [""]
      }
    ],
    yAxis: {
      type: "value",
      axisTick: { show: false },
      axisLabel: {
        color: "#323841",
        fontSize: 12
      }
    },
    series: series
  };
  myChart.setOption(options);
};

const handleResize = () => {
  myChart && myChart.resize();
};

watch(
  () => props.params,
  () => {
    init();
  },
  {
    immediate: true,
    deep: true
  }
);
</script>

<style lang="scss" scoped>
.distribution-container {
  width: 100%;
  //min-width: 575px;
  height: 100%;
  position: relative;
  .chart {
    width: 100%;
    height: 100%;
  }
  .distribution-titles {
    position: absolute;
    width: 100%;
    height: 30px;
    bottom: 10px;
    left: 0;
    padding: 0 5%;
    &-core {
      display: flex;
      margin: 0 auto;
      height: 100%;
      line-height: 30px;
      div {
        width: 100px;
        text-align: center;
        font-size: 14px;
        word-break: keep-all;
        &:last-child {
          margin-right: 0;
        }
      }
    }
  }
}
</style>

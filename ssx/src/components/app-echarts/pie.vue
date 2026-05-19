<template>
  <div :style="style">
    <div class="app-echarts-pie" ref="chartRef"></div>
  </div>
</template>

<script setup>
import { watch, onBeforeUnmount, ref, computed, nextTick } from "vue";
import * as echarts from "echarts";
const props = defineProps({
  //图表中间的文字
  name: {
    type: String
  },
  nameSize: {
    type: Number,
    default: 12
  },
  namePosition: {
    x: "center",
    y: "center"
  },
  data: {
    type: Array,
    default: () => []
  },
  radius: {
    type: Array,
    default: ["40%", "60%"]
  },
  center: {
    type: Array,
    default: ["50%", "50%"]
  },
  nameKey: {
    type: String,
    default: "name"
  },
  valueKey: {
    type: String,
    default: "value"
  },
  tooltipFormatter: {
    type: Function,
    default: (data) => {
      return (
        data.name +
        "<br />" +
        "数量:" +
        data.value +
        "<br />" +
        "占比:" +
        data.percent.toFixed2(2) +
        "%"
      );
    }
  },
  labelFormatter: {
    type: Function,
    default: (params) => {
      return [
        "{percent|" + params.percent.toFixed2(2) + "%}",
        "{name|" + params.name + "}"
      ].join("\n");
    }
  },
  animation: {
    type: Boolean,
    default: false
  },
  color: {
    type: Array,
    default: () => [
      "#2E83F4",
      "#ff9f00",
      "#24C2BC",
      "#85C1FF",
      "#16398E",
      "#59A887",
      "#BF00BF",
      "#912EDC",
      "#2EA1DC",
      "#FFA033",
      "#FAFF5D",
      "#44FF95",
      "#21D1FF",
      "#217AFF",
      "#A25BFF",
      "#A8FF5D",
      "#CB0ECB",
      "#342EDC",
      "#2EDCB9",
      "#FFC44D",
      "#E5FF5D",
      "#21FFF0",
      "#21BBFF",
      "#406CFF",
      "#FA5BFF",
      "#219FFF",
      "#DC2EDC",
      "#2E68DC",
      "#FF8433",
      "#FFE45D",
      "#21E8FF",
      "#6B5BFF",
      "#FF40AC",
      "#E740FF",
      "#FF4040",
      "#EC0000"
    ]
  },
  labelRich: {
    type: Object,
    default: () => {
      return {
        name: {
          color: "#333",
          lineHeight: 20
        },
        percent: {
          color: "#3374EB"
        }
      };
    }
  },
  width: {
    type: String,
    default: "100%"
  },
  height: {
    type: String,
    default: "100%"
  },
  legend: {
    type: Object,
    default: null //得用null 否则 会出现默认的legend
  }
});

let myChart = null;
const chartRef = ref();
const emit = defineEmits(["click"]);

const style = computed(() => {
  return {
    width: props.width,
    height: props.height
  };
});

const createChart = () => {
  if (myChart) {
    myChart.dispose();
  }
  myChart = echarts.init(chartRef.value);
  if (!props.data.length) {
    return;
  }

  const data = props.data.map((item) => {
    return {
      ...item,
      name: item[props.nameKey],
      value: item[props.valueKey]
    };
  });
  const options = {
    animation: props.animation,
    legend: props.legend,
    title: Object.assign(
      {
        show: true,
        text: props.name,
        textAlign: "center",
        textStyle: {
          fontSize: props.nameSize,
          color: "#333",
          fontWeight: "bold"
        },
        offsetCenter: [100, 100]
      },
      props.namePosition
    ),
    tooltip: {
      trigger: "item"
    },
    series: [
      {
        type: "pie",
        radius: props.radius,
        center: props.center,
        avoidLabelOverlap: true,
        label: {
          fontSize: 12,
          show: true,
          rich: props.labelRich
        },
        labelLine: {
          show: true
        },
        color: props.color,
        data: data,
        selectedMode: "single",
        selectedOffset: 0
        //hoverAnimation: false
      }
    ]
  };
  if (props.tooltipFormatter) {
    options.tooltip.formatter = props.tooltipFormatter;
  }
  if (props.labelFormatter) {
    options.series[0].label.formatter = props.labelFormatter;
  }
  myChart.setOption(options);
  myChart.on("click", (...args) => {
    emit("click", ...args);
  });
};

const update = (options) => {
  if (!myChart) {
    return;
  }
  myChart.setOption(options, true);
};

const getInstacne = () => {
  if (!myChart) {
    return;
  }
  return myChart;
};

const getOption = () => {
  if (!myChart) {
    return;
  }
  return myChart.getOption();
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
  getInstacne,
  resize,
  getOption,
  update,
  getImage
});
</script>

<style lang="scss" scoped>
.app-echarts-pie {
  width: 100%;
  height: 100%;
}
</style>

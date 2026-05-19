<template>
  <div :style="style">
    <app-loading text="地图资源加载中..." v-if="loading" height="100%" />
    <div class="chart" ref="chartRef"></div>
  </div>
</template>

<script setup>
import { computed, ref, toRefs, watch, onBeforeUnmount } from "vue";
import * as echarts from "echarts";
import { dealMapJson } from "@/utils/map";
import { area_default } from "@/utils/common";
const emit = defineEmits(["map-click"]);
const props = defineProps({
  areaCode: {
    type: [String, Number],
    required: true
  },
  data: {
    type: Array,
    default: () => []
  },
  nameKey: {
    type: String,
    default: "name"
  },
  valueKey: {
    type: String,
    default: "value"
  },
  showVisualMap: {
    type: Boolean,
    default: false
  },
  showKey: {
    type: String
  },
  width: {
    type: String,
    default: "100%"
  },
  height: {
    type: String,
    default: "100%"
  }
});

const { data } = toRefs(props);
const loading = ref(false);
const valueKey = computed(() => {
  return props.showKey || props.valueKey;
});
const minMidMax = ref({
  min: 0,
  max: 0,
  mid: 0
});

const chartRef = ref();
let myChart = null;

const suffix = computed(() => {
  let sf = "";
  if (data.value.length) {
    let fd = data.value[0];
    let val = fd[valueKey.value] ? fd[valueKey.value] : 0;
    sf = val.toString().replace(/[\d\.]/g, "");
  }
  return sf;
});

const style = computed(() => {
  return {
    width: props.width,
    height: props.height
  };
});

const mapData = computed(() => {
  let res = data.value.map((item) => {
    let value = item[valueKey.value] ? item[valueKey.value] : 0;
    return {
      ...item,
      name: item[props.nameKey],
      value: Number(value.toString().replace(suffix.value, ""))
    };
  });
  return res;
});

const calcMinMidMaxValue = () => {
  let res = {
    max: 0,
    min: 0,
    mid: 0
  };
  const valueList = mapData.value.map((item) => {
    let value = item[valueKey.value] ? item[valueKey.value] : 0;
    return Number(value.toString().replace(suffix.value, ""));
  });
  if (valueList.length && valueList.length > 0) {
    res = {
      min: 0,
      max: Math.max.apply(Math, valueList)
    };
  }
  //保证res.mid > 0;
  res.mid = Math.max(1, Math.floor((res.max + res.min) / 2));
  minMidMax.value = res;
};

const mapClick = (params) => {
  if (params.data?.value) {
    emit("map-click", {
      name: params.data.name,
      code: params.data.code
    });
  }
};

const init = () => {
  calcMinMidMaxValue();
  dealMapJson(props.areaCode, initChart);
};

const diffText = (value) => {
  let diff = value - minMidMax.value.mid;
  let percent = diff / minMidMax.value.mid;
  return `较均值${Math.floor(percent * 100)}%`;
};

const calcVisualMap = (value) => {
  return `${value.toFixed(0)}${suffix.value}\n${diffText(value)}`;
};

const layoutCenter = computed(() => {
  if (props.areaCode.toString() === area_default().id) {
    return ["50%", "60%"];
  }
  return ["50%", "50%"];
});

const initChart = (mapJson) => {
  loading.value = false;
  if (!myChart) {
    myChart = echarts.init(chartRef.value);
  } else {
    myChart.clear();
  }

  const option = {
    tooltip: {
      trigger: "item",
      transitionDuration: 0.2,
      formatter: (params) => {
        if (params.name && params.data?.[valueKey.value]) {
          return `${params.name}:${params.data?.[valueKey.value]}`;
        }
      }
    },
    visualMap: {
      show: props.showVisualMap && minMidMax.value.max > 0,
      type: "continuous",
      right: "20px",
      bottom: "20px",
      precision: 0,
      min: minMidMax.value.min,
      max: minMidMax.value.max,
      itemWidth: 6,
      text: [
        minMidMax.value.max + suffix.value,
        minMidMax.value.min + suffix.value
      ],
      calculable: false,
      showLabel: true,
      inRange: {
        color: [
          "#88E7C7",
          "#B1DFA1",
          "#3D9EC6",
          "#F0F0F0",
          "#77A2F2",
          "#FEE94E",
          "#FF6C6C"
        ]
      },
      textStyle: {
        color: "#fff",
        backgroundColor: "rgba(51,116,235,0.8)",
        fontSize: 13,
        padding: [4, 10, 2, 10],
        borderRadius: 10,
        rich: {
          left: {
            align: "left"
          },
          value: {
            align: "left"
          }
        }
      },
      formatter: calcVisualMap
    },
    series: [
      {
        data: mapData.value,
        type: "map",
        map: "map",
        roam: true,
        selectedMode: "false",
        //layoutCenter 和 layoutSize必须同时存在才会生效
        layoutCenter: layoutCenter.value,
        layoutSize: "80%"
      }
    ]
  };
  echarts.registerMap("map", mapJson);
  myChart.setOption(option);
  myChart.on("click", mapClick);
};

const resize = () => {
  myChart && myChart.resize();
  //resize的时候 地图 可能会变全蓝  但是  重绘 感觉 性能上不划算
  //init();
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

onBeforeUnmount(() => {
  myChart = null;
});

watch(
  () => [props.showKey, props.areaCode, props.data],
  () => {
    loading.value = true;
    init();
  },
  {
    immediate: true,
    deep: true
  }
);

defineExpose({
  resize,
  getImage
});
</script>
<style lang="scss">
.chart {
  width: 100%;
  height: 100%;
}
</style>

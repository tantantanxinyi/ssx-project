<template>
  <div class="map-core">
    <app-loading text="地图资源加载中..." v-if="loading" height="100%" />
    <div class="chart" ref="chartRef"></div>
  </div>
</template>

<script setup>
import { computed, ref, toRefs, watch, onBeforeUnmount } from "vue";
import * as echarts from "echarts";
import { dealMapJson } from "@/utils/map";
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
  name: {
    type: String,
    default: ""
  },
  firstCity: {
    type: String,
    default: ""
  }
});

const loading = ref(false);
const { data, firstCity } = toRefs(props);
const chartRef = ref();
let charts = null;
const planePath =
  "path://M1705.06,1318.313v-89.254l-319.9-221.799l0.073-208.063c0.521-84.662-26.629-121.796-63.961-121.491c-37.332-0.305-64.482,36.829-63.961,121.491l0.073,208.063l-319.9,221.799v89.254l330.343-157.288l12.238,241.308l-134.449,92.931l0.531,42.034l175.125-42.917l175.125,42.917l0.531-42.034l-134.449-92.931l12.238-241.308L1705.06,1318.313z";

const mapData = computed(() => {
  let res = data.value.map((item) => {
    return {
      ...item,
      name: item[props.nameKey],
      value: item[props.valueKey]
    };
  });
  return res;
});

const getLinesData = (mapJson, centerList) => {
  let arr = [];
  mapData.value.map((item) => {
    mapJson.features.map((i) => {
      if (
        item.name == i.properties.name &&
        item.name !== centerList.centerName
      ) {
        arr.push({
          coords: [centerList.center, i.properties.center],
          lineStyle: {
            curveness: 0.2
          }
        });
      }
    });
  });
  return arr;
};

const randomColor = () => {
  const hue = Math.floor(Math.random() * 360);
  const saturation = "70%";
  const lightness = "75%";
  return `hsl(${hue}, ${saturation}, ${lightness})`;
};

const getRegions = (mapJson) => {
  let features = mapJson.features;
  let reginos = features.map((item) => {
    const name = item.properties.name;
    const target = data.value.find((item) => {
      return item[[props.nameKey]] == name;
    });
    const color = target && target[props.valueKey] ? randomColor() : "#ccc";
    return {
      name,
      itemStyle: {
        areaColor: color
      }
    };
  });
  return reginos;
};

const getCenter = (mapJson) => {
  let centerList = {
    center: [],
    centerName: ""
  };
  let features = mapJson.features;
  let target = features.filter((item) => {
    return item.properties.name === firstCity.value;
  });
  if (target && target.length) {
    centerList.center = target[0].properties.center;
    centerList.centerName = target[0].properties.name;
  }
  return centerList;
};

const initChart = (mapJson) => {
  loading.value = false;
  if (!charts) {
    charts = echarts.init(chartRef.value);
  } else {
    charts.clear();
  }
  let center = getCenter(mapJson);
  let regions = getRegions(mapJson);
  let linesData = getLinesData(mapJson, center);
  const option = {
    geo: {
      tooltip: {
        trigger: "item",
        transitionDuration: 0.2,
        formatter: (params) => {
          if (!params.name) {
            return;
          }
          mapData.value.map((item) => {
            if (item.name == params.name) {
              params.value = item.value;
            }
          });
          return ` ${params.name}： ${params.value ? params.value : "-"}`;
        }
      },
      regions: regions,
      map: "map",
      roam: true,
      label: {
        show: true,
        color: "#fff"
      },
      emphasis: {
        itemStyle: {
          areaColor: "#ff6600",
          shadowOffsetX: 0,
          shadowOffsetY: 0,
          borderWidth: 0
        },
        label: {
          color: "#fff"
        }
      },
      itemStyle: {
        borderColor: "#eee",
        borderWidth: 0.5,
        areaColor: {
          type: "radial",
          x: 0.5,
          y: 0.5,
          r: 0.8,
          colorStops: [
            {
              offset: 0,
              color: "rgba(0, 10, 14, 0)"
            },
            {
              offset: 1,
              color: "rgba(0, 102, 154, 1)"
            }
          ]
        }
      }
    },
    tooltip: {
      trigger: "item",
      showDelay: 0,
      transitionDuration: 0.2
    },
    series: [
      {
        type: "lines",
        zlevel: 2,
        symbol: ["none", "arrow"],
        symbolSize: 10,
        effect: {
          show: false,
          period: 4,
          trailLength: 0.1,
          symbol: planePath,
          symbolSize: 15
        },
        lineStyle: {
          color: "blue",
          width: 2.5,
          opacity: 0.9,
          curveness: -0.2
        },
        data: linesData
      }
    ]
  };
  echarts.registerMap("map", mapJson);
  charts.setOption(option);
};

const resize = () => {
  charts && charts.resize();
};

watch(
  () => [props.areaCode, props.data],
  () => {
    loading.value = true;
    dealMapJson(props.areaCode, initChart);
  },
  {
    immediate: true,
    deep: true
  }
);

onBeforeUnmount(() => {
  charts = null;
});

defineExpose({
  resize
});
</script>
<style lang="scss" scoped>
.map-core {
  height: 380px;
  position: relative;
  .chart {
    width: 100%;
    height: 100%;
  }
}
</style>

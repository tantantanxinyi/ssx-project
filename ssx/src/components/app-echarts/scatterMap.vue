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
  }
});

const emit = defineEmits(["click"]);
const loading = ref(false);
const { data } = toRefs(props);
const chartRef = ref();
let charts = null;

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

const points = (mapJson) => {
  let arr = [];
  mapData.value.map((item) => {
    mapJson.features.forEach((i) => {
      if (item.code == i.properties.adcode) {
        arr.push({
          name: i.properties.name,
          value: i.properties.center
        });
      }
    });
  });
  return arr;
};

const initChart = (mapJson) => {
  loading.value = false;
  if (!charts) {
    charts = echarts.init(chartRef.value);
  } else {
    charts.clear();
  }
  let point = points(mapJson);
  const option = {
    geo: {
      zoom: 1.2,
      tooltip: {
        trigger: "item",
        transitionDuration: 0.2,
        formatter: (params) => {
          mapData.value.map((item) => {
            if (item.name == params.name) params.value = item.value;
          });
          return ` ${params.name}： ${params.value ? params.value : "-"}`;
        }
      },
      map: "china",
      label: {
        show: false,
        color: "#333"
      },
      roam: true,
      itemStyle: {
        borderColor: "#5089EC",
        borderWidth: 1,
        areaColor: {
          type: "radial",
          x: 0.5,
          y: 0.5,
          r: 0.8,
          colorStops: [
            {
              offset: 0,
              color: "rgba(0, 102, 154, 0)"
            },
            {
              offset: 1,
              color: "rgba(0, 102, 154, .4)"
            }
          ]
        }
      },

      emphasis: {
        itemStyle: {
          areaColor: "#2386AD",
          borderWidth: 1
        },
        label: {
          color: "#000"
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
        type: "effectScatter",
        coordinateSystem: "geo",
        effectType: "ripple",
        showEffectOn: "render",
        rippleEffect: {
          period: 1,
          scale: 2,
          brushType: "fill"
        },
        center: ["0%", "40%"],
        zlevel: 1,
        data: point,
        itemStyle: { color: "#00EEFF" }
      }
    ]
  };
  echarts.registerMap("china", mapJson);
  charts.setOption(option);
  charts.off("click").on("click", (params) => {
    const { name } = params;
    const target = mapData.value.find((item) => item.name === name);
    if (target) {
      charts.dispatchAction({
        type: "select",
        seriesIndex: 0,
        name: name
      });
      emit("click", {
        name: name,
        code: target.code
      });
    }
  });
};

const resize = () => {
  charts && charts.resize();
};

onBeforeUnmount(() => {
  charts = null;
});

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

defineExpose({
  resize
});
</script>
<style lang="scss" scoped>
.map-core {
  height: 380px;
  .chart {
    width: 100%;
    height: 100%;
  }
}
</style>

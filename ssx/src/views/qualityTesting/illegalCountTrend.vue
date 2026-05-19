<template>
  <Trend
    :data="chartData"
    ref="chartRef"
    title="违规量走势"
    :loading="loading"
  />
</template>

<script setup>
import { watch, ref } from "vue";
import { trendChartApi } from "@/api/znzj";
import Trend from "./trend.vue";

const props = defineProps({
  params: {
    type: Object,
    required: true
  }
});

const chartData = ref([]);
const chartRef = ref();
const loading = ref(false);
const init = () => {
  loading.value = true;
  let negativeCaseType = ["服务言行类", "服务质效类"];
  trendChartApi(
    Object.assign({}, props.params, {
      negativeCaseType
    })
  ).then((res) => {
    loading.value = false;
    let result = [];
    let total = {
      name: "总量",
      data: []
    };
    let totalMap = {};
    res.data.forEach((item) => {
      result.push({
        name: item.groupType,
        data: item.groupList
      });
      item.groupList.forEach((item) => {
        if (!totalMap[item.name]) {
          totalMap[item.name] = 0;
        }
        totalMap[item.name] += item.countInt;
      });
    });

    result = result.sort((a, b) => {
      return a.name.localeCompare(b.name, "zh-Hans-CN", {
        sensitivity: "accent"
      });
    });

    for (let key in totalMap) {
      total.data.push({
        name: key,
        countInt: totalMap[key]
      });
    }
    if (result.length) {
      chartData.value = [total, ...result];
    } else {
      chartData.value = [];
    }
  });
};

const handleReize = () => {
  chartRef.value && chartRef.value.resize();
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

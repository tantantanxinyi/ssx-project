<template>
  <app-panel
    title="负面案例趋势"
    class="overview-center overview-item"
    @resize="handleResize"
    title-height="32px"
  >
    <template #top-right>
      <div class="options-right">
        <label>负面案例</label>
        <el-select
          v-model="negativeCaseType"
          :multiple="optionsMap.negative_case_type.isMulti"
          collapse-tags
          collapse-tags-tooltip
          clearable
          @change="init"
        >
          <el-option
            v-for="(item, index) in optionsMap.negative_case_type.list"
            :key="index"
            :value="item.value"
            :label="item.label"
          />
        </el-select></div
    ></template>
    <div class="p-4">
      <Trend :data="chartData" ref="chartRef" :loading="loading" />
    </div>
  </app-panel>
</template>

<script setup>
import { ref, watch } from "vue";
import { trendChartApi } from "@/api/znzj";
import Trend from "./trend.vue";

const emit = defineEmits(["requested"]);
const props = defineProps({
  params: {
    type: Object,
    required: true
  },
  optionsMap: {
    type: Object,
    required: true
  }
});

const negativeCaseType = ref([]);
const chartData = ref([]);
const chartRef = ref();
const loading = ref(false);

const init = () => {
  let params = Object.assign({}, props.params, {
    negativeCaseType: negativeCaseType.value || []
  });
  loading.value = true;
  trendChartApi(params).then((res) => {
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
      item.groupList.forEach((item, index) => {
        if (!totalMap[item.name]) {
          totalMap[item.name] = {
            count: 0,
            sort: index
          };
        }
        totalMap[item.name].count += item.countInt;
      });
    });
    total.data = [];
    for (let key in totalMap) {
      const { count, sort } = totalMap[key];
      total.data[sort] = {
        name: key,
        countInt: count
      };
      // total.data.push({
      //   name: key,
      //   countInt: totalMap[key].count
      // });
    }
    result = result.sort((a, b) => {
      return a.name.localeCompare(b.name, "zh-Hans-CN", {
        sensitivity: "accent"
      });
    });
    if (!params.negativeCaseType.length) {
      if (result.length) {
        chartData.value = [total, ...result];
      } else {
        chartData.value = [];
      }
    } else {
      chartData.value = [...result];
    }
    emit("requested", chartData.value);
  });
};

const handleResize = () => {
  chartRef.value && chartRef.value.resize();
};

watch(
  () => props.params,
  () => {
    init();
  },
  {
    deep: true,
    immediate: true
  }
);
</script>

<style lang="scss" scoped>
.options-right {
  label {
    margin-right: 10px;
    font-size: 14px;
  }
}
</style>

<template>
  <app-panel @resize="handleReize">
    <div class="type-chart">
      <div class="type-chart-negativeCaseType flex">
        <div class="flex-1">
          负面案例类别分布<span v-if="negativeCaseType"
            >（{{ negativeCaseType }}）</span
          >
        </div>
        <el-button text v-show="level === 1" @click="handleBack"
          ><img
            src="@/assets/images/return_normal.png"
            class="mr-1"
          />返回</el-button
        >
      </div>
      <app-loading v-if="loading" height="346px" />
      <div class="type-chart-chart">
        <app-echarts-pie
          v-if="level !== 1 && data.length"
          :data="data"
          value-key="count"
          :legend="legend"
          :center="center"
          :color="color"
          @click="handleClick"
          ref="chartRef1"
        />
        <app-echarts-pie
          v-if="level === 1 && data2.length"
          :data="data2"
          value-key="count"
          :legend="legend"
          :color="color2"
          :center="center2"
          ref="chartRef2"
        />
        <app-empty v-if="!data2.length && !data.length && !loading" />
      </div>
    </div>
  </app-panel>
</template>

<script setup>
import { nextTick, ref, watch } from "vue";
import { groupNegativeCaseTypeApi, groupNegativeCaseNameApi } from "@/api/znzj";

const props = defineProps({
  params: {
    type: Object,
    required: true
  }
});

const data = ref([]);
const data2 = ref([]);
const level = ref(-1);
const negativeCaseType = ref("");
const chartRef1 = ref();
const chartRef2 = ref();
const legend = {
  x: "center",
  y: "top",
  align: "left",
  origin: "horizontal",
  itemWidth: 12,
  itemHeight: 12,
  textStyle: {
    padding: [2, 0, 0, 0],
    rich: {}
  }
};
const loading = ref(false);

const center = ["50%", "50%"];
const center2 = ["50%", "65%"];
const color = ["#6AACFC", "#8271FF"];
const color2 = [
  "#00BBDA",
  "#6AACFC",
  "#8271FF",
  "#FF9F00",
  "#FF524D",
  "#555FFF",
  "#03BC95"
];

const getGroupData = () => {
  loading.value = true;
  data.value = [];
  groupNegativeCaseTypeApi(props.params).then((res) => {
    loading.value = false;
    nextTick(() => {
      data.value = res.data.sort((a, b) => {
        return a.name.localeCompare(b.name, "zh-Hans-CN", {
          sensitivity: "accent"
        });
      });
    });
  });
};

// const labelFormatter = (params) => {
//   return [
//     "{percent|" + params.data.ratio + "}",
//     "{name|" + params.name + "}"
//   ].join("\n");
// };

const getGroupData2 = () => {
  loading.value = true;
  data2.value = [];
  let params = Object.assign({}, props.params, {
    negativeCaseType: [negativeCaseType.value]
  });
  groupNegativeCaseNameApi(params).then((res) => {
    loading.value = false;
    nextTick(() => {
      data2.value = res.data.sort((a, b) => {
        return a.name.localeCompare(b.name, "zh-Hans-CN", {
          sensitivity: "accent"
        });
      });
    });
  });
};

const handleClick = (params) => {
  const { name } = params;
  negativeCaseType.value = name;
  level.value = 1;
};

const handleBack = () => {
  negativeCaseType.value = "";
  level.value = 0;
};

const handleReize = () => {
  chartRef1.value && chartRef1.value.resize();
  chartRef2.value && chartRef2.value.resize();
};

const reset = () => {
  //为了触发 level的watch
  level.value = -1;
  negativeCaseType.value = "";
  nextTick(() => {
    level.value = 0;
  });
};

watch(
  () => props.params,
  () => {
    reset();
  },
  {
    deep: true,
    immediate: true
  }
);

watch(
  () => level.value,
  (val) => {
    if (val === -1) {
      return;
    }
    if (val === 0) {
      getGroupData();
    } else {
      getGroupData2();
    }
  },
  {
    immediate: true
  }
);
</script>

<style lang="scss" scoped>
.type-chart {
  height: 100%;
  display: flex;
  flex-direction: column;
  &-negativeCaseType {
    font-size: 18px;
    margin-bottom: 20px;
  }
  &-chart {
    flex: 1;
  }
}
</style>

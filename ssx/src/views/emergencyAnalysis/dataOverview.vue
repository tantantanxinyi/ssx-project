<template>
  <div class="wrap">
    <div class="search-wrap">
      <div class="flex items-center gap-[10px]">
        <app-time-popover
          v-model:startTime="startTime"
          v-model:endTime="endTime"
          @change="handleTimeChange"
        />
        <app-area-popover v-model="areaCode" @change="handleAreaChange" />
      </div>
    </div>

    <div class="content-wrap">
      <DateOverviewChart
        class="mt20 content-item"
        :requestFn="dataPreviewTrendsApi"
        :params="params"
        type="ydsj"
        @getData="getData"
        @reload="handleReload"
      />
      <RegionalStatistics
        class="mt20 content-item"
        :params="params"
        :requestFn="dataPreviewGroupAreaApi"
        @getData="getAreaData"
        @reload="handleReload"
      />
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { dataPreviewTrendsApi, dataPreviewGroupAreaApi } from "@/api/ydsj";
import DateOverviewChart from "../blockageAnalysis/dateOverviewChart.vue";
import RegionalStatistics from "./regionalStatistics.vue";
import { labelMapToArray } from "@/utils/labels";
import {
  area_default,
  area_all_default,
  getFullAreaArray
} from "@/utils/common";
const props = defineProps({
  baseParams: {
    type: Object,
    default: () => {}
  }
});

const emit = defineEmits(["update:params", "getAllData"]);
const startTime = ref(props.baseParams.startTime);
const endTime = ref(props.baseParams.endTime);
const areaCode = ref(props.baseParams.areaCode);
const area = ref(props.baseParams.area);
const allArea = ref(area_all_default());

const trendDataReady = ref(false);
const areaDataReady = ref(false);
const trendData = ref([]);
const areaData = ref([]);

const params = computed(() => {
  return {
    startTime: startTime.value,
    endTime: endTime.value,
    labels: allArea.value
  };
});

const handleTimeChange = () => {
  emit("update:params", {
    ...props.baseParams,
    startTime: startTime.value,
    endTime: endTime.value
  });
};

const getFullArea = (data) => {
  let fullFormatValue = getFullAreaArray([data]);
  return labelMapToArray(fullFormatValue.length ? fullFormatValue[0] : {});
};

const handleAreaChange = (
  node,
  _parentNode,
  _parentData,
  _fullFormatValue,
  fullFormatValueLabels
) => {
  let mapId = area_default().id;
  if (!node.children.length) {
    mapId = node.pid;
  } else {
    mapId = node.id;
  }
  area.value = [
    {
      code: node.code,
      mapId: mapId,
      value: node.value
    }
  ];
  allArea.value = fullFormatValueLabels;

  emit("update:params", {
    ...props.baseParams,
    area: area.value,
    areaCode: areaCode.value
  });
};

const getData = (data) => {
  trendData.value = data;
  trendDataReady.value = true;
};

const getAreaData = (data) => {
  areaData.value = data;
  areaDataReady.value = true;
};

const getAllData = () => {
  if (trendDataReady.value && areaDataReady.value) {
    return {
      params: params.value,
      trendData: trendData.value,
      areaData: areaData.value
    };
  }
};

const handleReload = () => {
  trendDataReady.value = false;
  areaDataReady.value = false;
};

watch([trendDataReady, areaDataReady], ([trendReady, areaReady]) => {
  if (trendReady && areaReady) {
    emit("getAllData", getAllData());
  }
});

watch(
  () => props.baseParams,
  (val) => {
    area.value = val.area;
    areaCode.value = val.areaCode;
    startTime.value = val.startTime;
    endTime.value = val.endTime;
    allArea.value = getFullArea({
      code: area.value[0].code,
      id: areaCode.value,
      value: area.value[0].value
    });
  },
  {
    deep: true,
    immediate: true
  }
);
</script>

<style lang="scss" scoped>
.wrap {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  .search-wrap {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .content-wrap {
    flex: 1;
    overflow: auto;
    width: 100%;
  }
  .content-item {
    min-width: 960px;
  }
}
</style>

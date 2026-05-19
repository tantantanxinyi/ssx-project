<template>
  <div class="wrap">
    <div class="search-wrap">
      <div class="flex items-center gap-[10px]">
        <app-time-popover
          v-model:startTime="startTime"
          v-model:endTime="endTime"
          @change="hanadleTimeChange"
        />
        <app-area-popover v-model="areaCode" @change="handleAreaChange" />
      </div>
    </div>
    <div class="content-wrap">
      <DateOverviewChart
        class="mt20 content-item"
        :requestFn="dataPreviewTrendsApi"
        :params="params"
        type="ddfx"
        @reload="handleReload"
        @getData="getData"
      />
      <RegionalStatistics
        class="mt20 content-item"
        :params="params"
        :requestFn="dataPreviewGroupAreaApi"
        @reload="handleReload"
        @getData="getAreaData"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, watch, computed } from "vue";
import { dataPreviewTrendsApi, dataPreviewGroupAreaApi } from "@/api/ddfx";
import DateOverviewChart from "./dateOverviewChart.vue";
import RegionalStatistics from "./regionalStatistics.vue";
const props = defineProps({
  baseParams: {
    type: Object,
    default: () => {}
  }
});

const emit = defineEmits(["getAllData", "update:params"]);
const startTime = ref(props.baseParams.startTime);
const endTime = ref(props.baseParams.endTime);
const areaCode = ref(props.baseParams.areaCode);
const area = ref(props.baseParams.area);

const params = computed(() => {
  return {
    startTime: startTime.value,
    endTime: endTime.value,
    labels: area.value
  };
});

const trendData = ref([]);
const areaData = ref([]);
const trendDataReady = ref(false);
const areaDataReady = ref(false);

const hanadleTimeChange = () => {
  emit("update:params", {
    ...props.baseParams,
    startTime: startTime.value,
    endTime: endTime.value
  });
};

const handleAreaChange = (
  _node,
  _parentNode,
  _parentData,
  _fullFormatValue,
  fullFormatValueLabels
) => {
  area.value = fullFormatValueLabels;
  emit("update:params", {
    ...props.baseParams,
    areaCode: areaCode.value,
    area: area.value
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

const handleReload = () => {
  trendDataReady.value = false;
  areaDataReady.value = false;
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
  },
  {
    deep: true
  }
);

defineExpose({
  getAllData
});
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

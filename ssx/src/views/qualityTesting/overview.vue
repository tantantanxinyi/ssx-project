<template>
  <div class="overview">
    <TotalChart :params="params" :optionsMap="optionsMap" />
    <div class="overview-top overview-item mt-[20px]">
      <SortPanel
        :params="params"
        :optionsMap="optionsMap"
        :areaId="areaId"
        @getSeatNumber="handleGetSeatNumber"
        @getDrillArea="handleGetDrillArea"
      />
      <TypeChart :params="params" />
    </div>
    <TrendChart
      :params="params"
      :optionsMap="optionsMap"
      @requested="handleRequested"
    />
  </div>
</template>

<script setup>
import SortPanel from "./sortPanel.vue";
import TypeChart from "./typeChart.vue";
import TrendChart from "./trendChart.vue";
import TotalChart from "./totalChart.vue";

const props = defineProps({
  params: {
    type: Object,
    required: true
  },
  optionsMap: {
    type: Object,
    required: true
  },
  areaId: {
    type: [String, Number]
  }
});

const emit = defineEmits(["requested", "getSeatNumber", "getDrillArea"]);

const handleRequested = (data) => {
  emit("requested", data);
};

const handleGetSeatNumber = (number) => {
  emit("getSeatNumber", number);
};

const handleGetDrillArea = (area) => {
  emit("getDrillArea", area);
};
</script>

<style lang="scss" scoped>
.overview {
  height: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  &-top {
    width: 100%;
    display: flex;
    height: 430px;
    font-size: 14px;
    overflow: hidden;
    :deep(.app-panel) {
      height: 100%;
      width: calc(50% - 10px);
      flex-shrink: 0;
      .app-panel-body {
        height: 100%;
        padding: 20px;
      }
      &:first-child {
        margin-right: 20px;
      }
    }
  }
  &-center {
    height: 360px;
    :deep(.app-panel-body) {
      height: calc(100% - 44px);
    }
  }
  &-item {
    margin-bottom: 20px;
  }
}
</style>

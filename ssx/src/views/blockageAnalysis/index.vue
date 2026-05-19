<template>
  <app-container
    use-shadow
    use-blockage-analysisMenu
    use-back
    back-home
    :title="['深度挖掘', '堵点分析']"
    :use-collapse="false"
  >
    <template #left></template>
    <template #right>
      <Right
        :params="active"
        :data="promptData"
        :get-prompt="getBlockageDataPrompt"
      ></Right>
    </template>
    <app-tabs v-model="active">
      <app-tab-pane label="堵点概览" :name="0">
        <BlockageOverview
          v-if="requestedMap['0']"
          :base-params="baseParams"
          @update:params="handleParamsChange"
        />
      </app-tab-pane>
      <app-tab-pane label="数据概览" :name="1">
        <DataOverview
          v-if="requestedMap['1']"
          :base-params="baseParams"
          @getAllData="getData"
          @update:params="handleParamsChange"
        />
      </app-tab-pane>
    </app-tabs>
  </app-container>
</template>
<script setup>
import { nextTick, ref, watch } from "vue";
import BlockageOverview from "./blockageOverview.vue";
import DataOverview from "./dataOverview.vue";
import Right from "./right.vue";
import { getBlockageDataPrompt } from "@/api/prompt";
import { saveTracking, moduleList } from "@/utils";
import { defaultTimeRange } from "@/hooks/useDate";
import { area_default, area_all_default } from "@/utils/common";
defineOptions({
  name: "BlockageAnalysis"
});

const startTime = ref(defaultTimeRange().startTime);
const endTime = ref(defaultTimeRange().endTime);
const areaCode = ref(area_default().id);
const area = ref(area_all_default());
const currentArea = ref(area_default());
const baseParams = ref({
  areaCode: areaCode.value,
  startTime: startTime.value,
  endTime: endTime.value,
  area: area.value,
  currentArea: currentArea.value
});

const active = ref(0);

const requestedMap = ref({
  0: false,
  1: false
});

const promptData = ref({});

const handleParamsChange = (params) => {
  baseParams.value = params;
};

const getData = (value) => {
  promptData.value = value;
};

watch(
  () => active.value,
  (val) => {
    if (!requestedMap.value[val]) {
      requestedMap.value[val] = true;
      if (val === 0) {
        saveTracking(moduleList.srfx.ddfx.ddgl);
      } else {
        saveTracking(moduleList.srfx.ddfx.sjgl);
      }
    }
  },
  {
    immediate: true
  }
);
</script>
<style lang="scss" scoped></style>

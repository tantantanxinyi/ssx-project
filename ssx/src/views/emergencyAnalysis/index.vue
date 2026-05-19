<template>
  <app-container
    use-blockage-analysisMenu
    use-back
    back-home
    :title="['深度挖掘', '异动事件']"
    :use-collapse="false"
  >
    <template #left></template>
    <template #right>
      <Right
        :params="active"
        :data="promptData"
        :get-prompt="getEmergencyDataPrompt"
      ></Right>
    </template>
    <app-tabs v-model="active">
      <app-tab-pane label="异动概览" :name="0">
        <EmergencyOverview
          v-if="requestedMap['0']"
          :base-params="baseParams"
          @update:params="handleParamsChange"
        />
      </app-tab-pane>
      <app-tab-pane label="数据概览" :name="1">
        <DataOverview
          v-if="requestedMap['1']"
          @getAllData="getData"
          :base-params="baseParams"
          @update:params="handleParamsChange"
        />
      </app-tab-pane>
    </app-tabs>
  </app-container>
</template>
<script setup>
import { ref, watch } from "vue";
import EmergencyOverview from "./emergencyOverview.vue";
import DataOverview from "./dataOverview.vue";
import Right from "../blockageAnalysis/right.vue";
import { getEmergencyDataPrompt } from "@/api/prompt";
import { saveTracking, moduleList } from "@/utils";
import { defaultTimeRange } from "@/hooks/useDate";
import { area_default, area_all_default } from "@/utils/common";
import store from "@/store";
defineOptions({
  name: "EmergencyAnalysis"
});

const startTime = ref(defaultTimeRange().startTime);
const endTime = ref(defaultTimeRange().endTime);
const areaCode = ref(area_default().id);
//area 是一个 数组
const area = ref(area_all_default());
const baseParams = ref({
  areaCode: areaCode.value,
  startTime: startTime.value,
  endTime: endTime.value,
  area: area.value
});

const findTreeNodeById = (id, root) => {
  if (root.id === id) {
    return root;
  }
  if (root.children && root.children.length > 0) {
    for (const child of root.children) {
      const found = findTreeNodeById(child, id);
      if (found) {
        return found;
      }
    }
  }
  return null;
};

const arr = store.state.areaTree.data;
let mapId = area_default().id;
if (arr && arr.length) {
  const result = findTreeNodeById(area_default().id, arr[0]);
  if (result) {
    if (result.children && result.children.length) {
      mapId = result.id;
    } else {
      mapId = result.pid;
    }
  }
}

areaCode.value = mapId;
area.value = {
  mapId: mapId,
  value: area_default().value,
  code: area_default().code
};

const handleParamsChange = (params) => {
  baseParams.value = params;
};

const requestedMap = ref({
  0: false,
  1: false
});

const active = ref(0);

const promptData = ref({});

const getData = (value) => {
  promptData.value = value;
};

watch(
  () => active.value,
  (val) => {
    if (!requestedMap.value[val]) {
      requestedMap.value[val] = true;
      if (val === 0) {
        saveTracking(moduleList.srfx.ydsj.ydgl);
      } else {
        saveTracking(moduleList.srfx.ydsj.sjgl);
      }
    }
  },
  {
    immediate: true
  }
);
</script>
<style lang="scss" scoped></style>

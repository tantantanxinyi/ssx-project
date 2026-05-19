<template>
  <app-container
    useBack
    :useChannel="false"
    use-blockage-analysisMenu
    :title="['深度挖掘', '意见建议']"
  >
    <template #left>
      <app-left-panel>
        <suggestLeftContent :params="params1" ref="leftRef" />
      </app-left-panel>
    </template>
    <template #right>
      <app-right-panel>
        <app-ai></app-ai>
      </app-right-panel>
    </template>
    <template #top>
      <top-title :params="params1"></top-title>
    </template>
    <main class="flex flex-col h-full overflow-hidden">
      <conditionTab
        :params="params2"
        @change="setParams"
        :report-disabled="total === 0"
        :download-disabled="
          total === 0 || !hasMenuPerm(moduleList.srfx.yjjy.download)
        "
        @get-report="getReport"
      />
      <section class="flex-1 overflow-hidden">
        <wjhList
          v-if="!isTogether"
          :params="params"
          @get-list="getAllList"
        ></wjhList>
        <jhList
          v-if="isTogether"
          :params="params"
          @get-list="getAllList"
        ></jhList>
      </section>
    </main>
    <report-dialog
      v-model="reportVisible"
      :params="params"
      :data="reportData"
      :type="reportType"
    />
  </app-container>
</template>

<script setup>
import { ref, computed } from "vue";
import suggestLeftContent from "./suggestLeftContent.vue";
import wjhList from "./wjhList.vue";
import jhList from "./jhList.vue";
import topTitle from "./topTitle.vue";
import conditionTab from "./conditionTab.vue";
import { aesDecrypt } from "@/utils/safety.js";
import { useRoute } from "vue-router";
import { cloneDeep } from "lodash";
import ReportDialog from "./reportDialog.vue";
import { pageList, pageGroup } from "@/api/yjjy";
import { hasMenuPerm } from "@/utils/perm";
import { moduleList } from "@/utils";
defineOptions({
  name: "OpinionSuggestionMain"
});
const route = useRoute();
const queryRoute = JSON.parse(aesDecrypt(route.query.data));
const isTogether = ref(false);
const reportVisible = ref(false);
const reportData = ref({});
const reportType = ref(0);
const leftRef = ref();
//会被覆盖
const params = ref({
  startTime: queryRoute.startTime,
  endTime: queryRoute.endTime,
  labels: cloneDeep(queryRoute.labels),
  orderKey: queryRoute?.orderKey || "sql",
  orderType: queryRoute?.orderType || "desc",
  subKey: queryRoute?.subKey || ""
});

//完全依赖 params
const params1 = computed(() => {
  if (Object.keys(params).length) {
    return {
      startTime: params.value.startTime,
      endTime: params.value.endTime,
      labels: params.value.labels
    };
  }
  return {};
});

//只赋值一次
const params2 = ref({
  startTime: queryRoute.startTime,
  endTime: queryRoute.endTime,
  labels: cloneDeep(queryRoute.labels),
  orderKey: queryRoute?.orderKey || "sql",
  orderType: queryRoute?.orderType || "desc",
  subKey: queryRoute?.subKey || ""
});

const setParams = ({ data, isTogether: isTogetherStatus }) => {
  isTogether.value = isTogetherStatus;
  params.value = {
    startTime: data.startTime,
    endTime: data.endTime,
    labels: cloneDeep(data.labels),
    orderKey: data?.orderKey || "sql",
    orderType: data?.orderType || "desc",
    subKey: data?.subKey || ""
  };
};

const total = ref(0);

const getAllList = (value) => {
  total.value = value;
};

const getData = async () => {
  const { overviewData, sourceData, trendData } = leftRef.value.getData();
  const p = Object.assign({}, params.value, {
    pageNum: 1,
    pageSize: 10
  });
  const { data: wjhData } = await pageList(p);
  const { data: jhData } = await pageGroup(p);
  const tData = trendData.length ? trendData[0]?.data : [];
  return {
    overviewData,
    sourceData,
    trendData: tData,
    wjhData: wjhData.data,
    jhData: jhData.data
  };
};

const getReport = async (type) => {
  reportData.value = await getData();
  reportType.value = type;
  reportVisible.value = true;
};
</script>

<style lang="scss" scoped></style>

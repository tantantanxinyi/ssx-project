<template>
  <app-container
    useBack
    :useChannel="false"
    use-blockage-analysisMenu
    :title="['深度挖掘', '投诉举报']"
  >
    <template #left>
      <app-left-panel>
        <complainLeftContent
          :params="params1"
          ref="leftRef"
        ></complainLeftContent>
      </app-left-panel>
    </template>
    <template #right>
      <app-right-panel>
        <app-ai></app-ai>
      </app-right-panel>
    </template>

    <template #top>
      <TopTitle :params="params" :detailParams="detailParams"></TopTitle>
    </template>

    <main class="flex flex-col h-full overflow-hidden">
      <ConditionTab
        :params="params2"
        :detailParams="detailParams"
        :custom="isCustomQuery"
        :report-disabled="total === 0"
        :download-disabled="
          total === 0 || !hasMenuPerm(moduleList.srfx.tsjb.download)
        "
        @change="setParams"
        @getReport="getReport"
      ></ConditionTab>
      <section class="flex-1 overflow-hidden">
        <TsList :params="params" @get-list="getListData"></TsList>
      </section>
    </main>
    <DeepSeekReportDialiog
      :params="params"
      :data="reportData"
      v-model="visible"
      :type="reportType"
      ref="deepSeekReportDialiogRef"
    />
  </app-container>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import { aesDecrypt } from "@/utils/safety.js";
import ComplainLeftContent from "./complainLeftContent.vue";
import ConditionTab from "./conditionTab.vue";
import DeepSeekReportDialiog from "./deepSeekReportDialiog.vue";
import TopTitle from "./topTitle.vue";
import TsList from "./tsList.vue";
import { glyyCode, wtlxCode, ssywCode } from "@/utils/common";
import { cloneDeep } from "lodash";
import { pageList } from "@/api/tssj";
import { ElLoading } from "element-plus";
import { checkReportLimit } from "@/api/rdbz";
import { moduleList } from "@/utils/index.js";
import { hasMenuPerm } from "@/utils/perm.js";

defineOptions({
  name: "ComplainReportMain"
});
const route = useRoute();

const leftRef = ref();

const params = ref({});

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
const params2 = ref({});

const visible = ref(false);

const isCustomQuery = ref(false);

const detailParams = ref({});
const listData = ref([]);
const reportData = ref({});

const total = ref(0);
const reportType = ref(-1);

const setParams = (value) => {
  let labels = [];
  if (!isCustomQuery.value) {
    labels = detailParams.value.labels.concat(value.labels);
  } else {
    labels = value.labels;
  }

  params.value = {
    startTime: value.startTime,
    endTime: value.endTime,
    labels: cloneDeep(labels),
    orderKey: value?.orderKey || "gdkssj",
    orderType: value?.orderType || "desc"
  };
};

const getData = async () => {
  await getReportListData();
  let leftData = leftRef.value.getData();
  let result = {
    ...leftData,
    params: params.value,
    listData: listData.value
  };
  return result;
};

const getReportListData = async () => {
  const loadingInstance = ElLoading.service({
    lock: true,
    text: "Loading",
    background: "rgba(255, 255, 255, 0.7)"
  });
  //要100条 真蠢
  const { data } = await pageList(
    Object.assign({}, params.value, { pageNum: 1, pageSize: 100 })
  );
  listData.value = data.data || [];
  loadingInstance && loadingInstance.close();
};

const getReport = async (type) => {
  await checkReportLimit();
  reportData.value = await getData();
  reportType.value = type;
  visible.value = true;
};

const getListData = ({ total: count }) => {
  total.value = count;
};

onMounted(() => {
  const queryRoute = JSON.parse(aesDecrypt(route.query.data));
  const {
    startTime,
    endTime,
    labels,
    issueType,
    taxBusiness,
    taxBusinessClassificationReason
  } = queryRoute;

  isCustomQuery.value = !(
    issueType &&
    taxBusiness &&
    taxBusinessClassificationReason
  );

  let paramLabels = [];
  if (!isCustomQuery.value) {
    paramLabels = labels.filter((item) => {
      return (
        item &&
        (item.code === "country" ||
          item.code === "province" ||
          item.code === "city" ||
          item.code === "county")
      );
    });
    let customLabels = [
      {
        code: ssywCode,
        value: taxBusiness
      },
      {
        code: glyyCode,
        value: taxBusinessClassificationReason
      },
      {
        code: wtlxCode,
        value: issueType
      }
    ];

    detailParams.value = {
      labels: customLabels,
      issueType,
      taxBusiness,
      taxBusinessClassificationReason
    };
  } else {
    paramLabels = labels;
  }

  params2.value = {
    startTime,
    endTime,
    labels: cloneDeep(paramLabels)
  };
  setParams({
    startTime,
    endTime,
    labels: cloneDeep(paramLabels)
  });
});
</script>

<style lang="scss" scoped></style>

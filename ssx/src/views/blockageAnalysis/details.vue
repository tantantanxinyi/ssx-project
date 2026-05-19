<template>
  <app-container
    :use-back="true"
    :use-channel="false"
    :use-collapse="false"
    use-blockage-analysisMenu
    :title="['深度挖掘', '堵点分析']"
  >
    <!-- <template #top>
      <div class="title ellipsis">
        <span :title="decodeData.title">
          {{ decodeData.title }}
        </span>
      </div>
    </template> -->
    <template #right></template>
    <div class="content">
      <app-overview :data="overviewData" :use-bg="false">
        <template #top-right>
          <div class="flex justify-end">
            <el-button
              class="mr-4"
              type="primary"
              plain
              :icon="Download"
              :disabled="
                !Boolean(+decodeData.count) ||
                !hasMenuPerm(moduleList.srfx.ddfx.download)
              "
              @click="handleDown"
              >下载</el-button
            >
            <el-dropdown
              placement="bottom"
              trigger="click"
              @command="handleCommand"
            >
              <el-button type="primary" plain :disabled="!isAllRequested">
                <el-icon style="margin-right: 4px">
                  <Document />
                </el-icon>
                生成报告
              </el-button>

              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item
                    v-for="item in largeModelOptions"
                    :key="item.value"
                    :command="item.value"
                    >{{ item.label }}</el-dropdown-item
                  >
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </template>
      </app-overview>
      <SqlqsChart
        class="mt20 content-item"
        :params="decodeQueryData"
        use-date-change
        @getData="getSqlqsData"
      />
      <DdfxChart
        class="mt20 content-item"
        :params="decodeQueryData"
        :title="decodeData"
        @getData="getDdfxData"
      />
      <OpinionTable
        class="mt20 content-item"
        :params="decodeQueryData"
        @get-data="getOpinionData"
      />
    </div>
    <report-dialog
      v-model="reportVisible"
      :params="reportParams"
      :type="reportType"
      :query="queryParams"
      :currentArea="decodeAreaData"
    >
    </report-dialog>
  </app-container>
</template>
<script setup>
import { ref, computed } from "vue";
import { useRoute } from "vue-router";
import { aesDecrypt } from "@/utils/safety.js";
import SqlqsChart from "./sqlqsChart.vue";
import OpinionTable from "./opinionTable.vue";
import DdfxChart from "./ddfxChart.vue";
import { Download } from "@element-plus/icons-vue";
import { downloadDemandListApi } from "@/api/ddfx.js";
import { moduleList } from "@/utils";
import { hasMenuPerm } from "@/utils/perm";
import { largeModelOptions } from "@/utils/common";
import { checkReportLimit } from "@/api/rdbz";
import ReportDialog from "./reportDialog.vue";
defineOptions({
  name: "BlockageDetail"
});
const route = useRoute();
const query = route.query;
const { data, queryData, area } = query;
const decodeQueryData = JSON.parse(aesDecrypt(queryData));
const decodeAreaData = JSON.parse(aesDecrypt(area));
const decodeData = JSON.parse(aesDecrypt(data));
const reportVisible = ref(false);
const reportType = ref(0);
const overviewData = ref([
  {
    name: "诉求量",
    count: decodeData.count,
    ratio: decodeData.countRingValue
  },
  {
    name: "诉求人数",
    count: decodeData.personCount,
    ratio: decodeData.personRingValue
  }
]);

const requestedMap = ref({
  sqlqs: false,
  ddfx: false,
  opinion: false
});

const queryParams = {
  startTime: decodeQueryData.startTime,
  endTime: decodeQueryData.endTime,
  labels: decodeQueryData.labels,
  title: decodeQueryData.title
};

const reportParams = ref({
  ddsql: decodeData.count,
  ddsqhs: decodeData.personCount,
  opinionData: [],
  subTitle: decodeData.subTitle,
  title: decodeData.title,
  copeSuggestion: "",
  appealType: [],
  businessItem: [],
  handleTaxStage: [],
  sqlqsData: [],
  startTime: decodeQueryData.startTime,
  endTime: decodeQueryData.endTime,
  area: decodeQueryData.labels
});

const isAllRequested = computed(() => {
  return Object.values(requestedMap.value).every((item) => item);
});

const getOpinionData = (data) => {
  requestedMap.value.opinion = true;
  reportParams.value.opinionData = data;
};

const getDdfxData = (result) => {
  requestedMap.value.ddfx = true;
  reportParams.value.copeSuggestion = result.copeSuggestion || "";
  reportParams.value.appealType = (result.appealType || []).slice(0, 5);
  reportParams.value.businessItem = (result.businessItem || []).slice(0, 5);
  reportParams.value.handleTaxStage = result.handleTaxStage || [];
};

const getSqlqsData = (data) => {
  requestedMap.value.sqlqs = true;
  reportParams.value.sqlqsData = data;
};

const handleCommand = async (index) => {
  await checkReportLimit();
  reportType.value = index;
  reportVisible.value = true;
};

const handleDown = () => {
  downloadDemandListApi("堵点原始诉求", decodeQueryData);
};
</script>
<style lang="scss" scoped>
.title {
  width: 880px;
  cursor: pointer;
  font-size: 22px;
  color: #1b2337;
  font-weight: bold;
}
.content {
  overflow: auto;
  height: 100%;
  :deep(.app-panel-title) {
    height: 32px !important;
  }
}
.content-item {
  min-width: 960px;
}
</style>

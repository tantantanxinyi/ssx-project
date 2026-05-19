<template>
  <app-container
    :use-back="true"
    :use-channel="false"
    use-blockage-analysisMenu
    :title="['快速分析', '热点捕捉']"
  >
    <template #left>
      <app-left-panel class="detail-left-panel">
        <WorkOrder :params="params2" @requested="handleWorkOrderRequested" />
      </app-left-panel>
    </template>
    <template #right>
      <app-right-panel>
        <app-ai />
      </app-right-panel>
    </template>

    <div class="main-content">
      <div class="relative">
        <div class="hot-title flex-1 flex justify-center align-center">
          <div class="hot-title-left ellipsis" :title="decodeData.name">
            {{ decodeData.name }}
          </div>
          <span class="hot-title-right">
            <img
              v-if="decodeData.isZswh !== 1"
              src="@/assets/images/queryTitle.png"
              @click="toDetail(decodeData)"
            />
            <img v-else src="@/assets/images/queryTitle2.png" />
          </span>
        </div>
        <div class="absolute top-0 right-0">
          <el-dropdown
            placement="bottom"
            trigger="click"
            :disabled="reportBtnLoading"
            @command="handleCommand"
          >
            <el-button type="primary" plain :disabled="reportBtnLoading">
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
      </div>
      <app-overview
        :data="overviewData"
        :use-bg="false"
        :loading="loading"
        v-if="loading || overviewData.length"
      />
      <SqlqsChart
        class="mt20"
        :params="params"
        use-date-change
        @requested="handleSqlqsRequested"
      />
      <HotArea
        class="mt20"
        :region="region"
        :params="params"
        @requested="handleHotAreaRequested"
      />
      <Causes
        class="mt20"
        :params="params2"
        @requested="handleCausesRequested"
      />
      <!-- <app-label-map class="mt20" :params="params2" :title="decodeData.name" /> -->
      <app-label-clustering-map
        class="mt20"
        :params="params"
        :title="decodeData.name"
        @requested="handleLabelClusteringMapRequested"
      />
    </div>
    <DetailReport
      v-model="showReport"
      width="1000px"
      :use-padding="false"
      :template="template"
      :type="reportType"
      @back="handleBack"
    />
    <DetailDialog
      v-model="visible"
      title="详情"
      width="1000px"
      :detail-info="detailInfo"
      @submit="visible = false"
      @cancle="visible = false"
    />
  </app-container>
</template>

<script setup>
defineOptions({
  name: "ProblemAnalysis"
});
import { computed, onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import { aesDecrypt } from "@/utils/safety.js";
import { detail } from "@/api/wtfx";

import { pageHotQuestion } from "@/api/wtfx";
import DetailDialog from "./detailDialog.vue";
import WorkOrder from "./workOrder.vue";
import SqlqsChart from "./sqlqsChart.vue";
import HotArea from "./hotArea.vue";
import Causes from "./causes.vue";
import DetailReport from "./detailReport.vue";
import { largeModelOptions } from "@/utils/common";
import { getProblemAnalysisTemplate } from "@/api/prompt";
import { Document } from "@element-plus/icons-vue";
import { useLongParams } from "@/hooks/useLongParams";
import { checkReportLimit } from "@/api/rdbz";

const route = useRoute();

const query = route.query;
const { hotId, data, queryUuid } = query;
const loading = ref(true);

const queryData = useLongParams().get(queryUuid);
const decodeQueryData = JSON.parse(aesDecrypt(queryData));

const decodeData = JSON.parse(aesDecrypt(data));

const region = decodeQueryData.region;
const showReport = ref(false);
const template = ref("");
const reportType = ref(0);
const overviewData = ref([]);
const jjCount = ref({ yjj: 0, wjj: 0 });
const causesData = ref([]);
const causesLoading = ref(true);
const hotAreaData = ref([]);
const hotAreaLoading = ref(true);
const hotStrengthData = ref([]);
const hotStrengthLoading = ref(true);

const workOrderData = ref([]);
const workOrderLoading = ref(true);

const labelClusteringMapData = ref([]);
const labelClusteringMapLoading = ref(true);

const detailInfo = ref({});
const visible = ref(false);

const reportBtnLoading = computed(() => {
  return (
    loading.value ||
    causesLoading.value ||
    hotAreaLoading.value ||
    hotStrengthLoading.value ||
    workOrderLoading.value ||
    labelClusteringMapLoading.value
  );
});

const params = {
  startTime: decodeQueryData.startTime,
  endTime: decodeQueryData.endTime,
  labels: decodeQueryData.labels,
  hotId: hotId
};

const params2 = computed(() => {
  let base = {
    startTime: decodeQueryData.startTime,
    endTime: decodeQueryData.endTime,
    labels: decodeQueryData.labels,
    hotId: hotId
  };
  if (decodeData.specificDescription) {
    base.specificDescription = decodeData.specificDescription;
  }
  return base;
});

const toDetail = (item) => {
  detail(item.hotId).then((res) => {
    detailInfo.value = res.data;
    visible.value = true;
  });
};

onMounted(() => {
  loading.value = true;
  pageHotQuestion({
    startTime: decodeQueryData.startTime,
    endTime: decodeQueryData.endTime,
    labels: decodeQueryData.labels,
    pageSize: 1,
    pageNum: 1,
    hotId: hotId
  }).then((res) => {
    if (res.data?.data?.length && res.data?.data[0]) {
      const data = res.data.data[0];
      overviewData.value = [
        {
          name: "诉求量",
          count: data.count,
          ratio: data.countRate
        },
        {
          name: "诉求人数",
          count: data.person,
          ratio: data.personRate
        },
        {
          name: "解决率",
          count: data.solve,
          ratio: data.solveRate
        }
      ];
    }
    loading.value = false;
  });
});

const handleSqlqsRequested = (sqlqs, yjj, wjj) => {
  causesLoading.value = false;
  jjCount.value = {
    sqlqs: sqlqs,
    yjj: yjj,
    wjj: wjj
  };
};

const handleCausesRequested = (data) => {
  causesData.value = data;
  causesLoading.value = false;
};

const handleHotAreaRequested = (data1, data2) => {
  hotAreaData.value = data1;
  hotStrengthData.value = data2;
  hotAreaLoading.value = false;
  hotStrengthLoading.value = false;
};

const handleWorkOrderRequested = (data) => {
  workOrderData.value = data;
  workOrderLoading.value = false;
};

const handleLabelClusteringMapRequested = (data) => {
  labelClusteringMapData.value = data;
  labelClusteringMapLoading.value = false;
};

const handleCommand = async (type) => {
  await checkReportLimit();
  reportType.value = type;
  template.value = await getProblemAnalysisTemplate({
    query: decodeQueryData,
    overview: overviewData.value,
    jjCount: jjCount.value,
    causes: causesData.value,
    hotArea: hotAreaData.value,
    hotStrength: hotStrengthData.value,
    workOrder: workOrderData.value,
    labelClusteringMap: labelClusteringMapData.value,
    title: decodeData.name
  });
  showReport.value = true;
};

const handleBack = () => {
  showReport.value = false;
};
</script>

<style lang="scss" scoped>
.hot-title {
  display: flex;
  align-items: center;
  line-height: 32px;
  margin-bottom: 40px;
  justify-content: center;
  padding: 0 120px;
  &-left {
    cursor: pointer;
    font-size: 26px;
    color: #1b2337;
    font-weight: bold;
  }
  &-right {
    margin-left: 15px;
    cursor: pointer;
    padding-top: 2px;
    img {
      //图片有点歪  下面多了点留白
      height: 30px;
      display: block;
      vertical-align: middle;
    }
  }
}

.detail-left-panel {
  width: 410px;
}

.main-content {
  overflow-y: auto;
  overflow-x: hidden;
  height: 100%;
}

.sqlqs {
  margin-top: 20px;
}
</style>

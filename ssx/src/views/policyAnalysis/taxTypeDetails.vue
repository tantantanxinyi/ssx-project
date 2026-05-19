<template>
  <app-container
    :use-collapse="false"
    use-back
    :use-channel="false"
    :use-right="active === 1 || active === 2"
    use-blockage-analysisMenu
    :title="['深度挖掘', '政策专题（一策式）']"
  >
    <template #right>
      <app-right-panel>
        <app-ai v-if="active === 1" />
        <ConflictReportHistory
          v-if="active === 2"
          ref="reportHistoryRef"
          @detail="handleReportDetail"
        />
      </app-right-panel>
    </template>
    <div class="main">
      <app-tabs v-model="active" v-show="!showReport">
        <app-tab-pane label="税种脑图" :name="0">
          <RelationshipGraph
            :params="params"
            ref="mapRef"
            v-if="requestedMap['0']"
          />
        </app-tab-pane>
        <app-tab-pane label="文件热度" :name="1">
          <FilePopularity :params="params" v-if="requestedMap['1']" />
        </app-tab-pane>
        <app-tab-pane label="相关税费争议" :name="2">
          <ConflictAnalysis
            :params="params"
            v-if="requestedMap['2']"
            @show-report="handleShowReport"
          ></ConflictAnalysis>
        </app-tab-pane>
      </app-tabs>
      <ConflictReport
        v-if="active === 2 && showReport"
        :html="reportHtml"
        :data="reportData"
        :doc-title="reportTitle"
        @back="handleReportBack"
        @save="handleReportSave"
      />
    </div>
  </app-container>
</template>

<script setup>
defineOptions({
  name: "TaxTypeDetails"
});
import { ref, watch } from "vue";
import { useRoute } from "vue-router";
import { aesDecrypt } from "@/utils/safety.js";
import RelationshipGraph from "./relationshipGraph.vue";
import FilePopularity from "./filePopularity.vue";
import ConflictAnalysis from "./conflictAnalysis.vue";
import ConflictReportHistory from "./conflict/conflictReportHistory.vue";
import ConflictReport from "./conflict/conflictReport.vue";
import { reportTypeCtfx } from "@/utils/common";
import { saveReport } from "@/api/rhfx";
import { ElMessage } from "element-plus";
import { checkReportLimit } from "@/api/rdbz";

const route = useRoute();
const query = route.query;
const queryParams = query.queryParams;
const params = JSON.parse(aesDecrypt(queryParams));
const active = ref(0);
const showReport = ref(false);
const reportData = ref({});
const reportId = ref("");
const reportHistoryRef = ref();
const reportHtml = ref("");
const reportTitle = ref("");
const mapRef = ref();

const requestedMap = ref({
  0: false,
  1: false,
  2: false
});

const handleShowReport = async (data) => {
  await checkReportLimit();
  showReport.value = true;
  reportData.value = data;
  //reportTitle.value = `关于${data.name}的分析报告`;
};

const handleReportBack = () => {
  showReport.value = false;
  reportTitle.value = "";
  reportId.value = "";
  reportHtml.value = "";
};

//保存报告  只需要 html和base64
const handleReportSave = ({ html, isEdit, base64 }, title) => {
  let params = {
    id: reportId.value || "",
    status: isEdit ? "2" : "1",
    //bgTitle: `关于${reportTitle.value}的分析报告`,
    bgTitle: title,
    report: html,
    pdfbase64str: base64,
    businesstype: reportTypeCtfx
  };
  saveReport(params).then((res) => {
    reportId.value = res.data;
    reportHistoryRef.value.refreshHistory();
    ElMessage.success("保存入库成功");
  });
};

const handleReportDetail = (data) => {
  const { bgTitle, report, id } = data;
  //reportTitle.value = bgTitle.replace(/^关于\s*(.*)\s*的分析报告$/, "$1");
  reportHtml.value = report;
  reportId.value = id;
  reportData.value = {};
  showReport.value = true;
};

watch(
  () => active.value,
  (val) => {
    if (val === 0) {
      mapRef.value && mapRef.value.layout();
    }
  }
);

//当切换到对应的tab后才 初始化tab的内容
watch(
  () => active.value,
  (val) => {
    if (!requestedMap.value[val]) {
      requestedMap.value[val] = true;
    }
  },
  {
    immediate: true
  }
);
</script>

<style lang="scss" scoped>
.main {
  height: 100%;
  position: relative;
}
</style>

<template>
  <div class="hot-analysis">
    <HotAnalysisContent
      :params="params"
      v-show="!reportVisible"
      @show-report="showReport"
    />
    <HotAnalysisReport
      v-if="reportVisible"
      :id="reportId"
      :html="reportHtml"
      :doc-title="reportTitle"
      :hot-list="reportHotList"
      :label-textes="reportLabelTextes"
      :type="reportType"
      @back="hideReport"
      @save="handleSave"
    />
  </div>
</template>

<script setup>
import { ref } from "vue";
import HotAnalysisContent from "./hotAnalysisContent.vue";
import HotAnalysisReport from "./hotAnalysisReport.vue";
const emit = defineEmits(["refresh"]);
const props = defineProps({
  params: {
    type: Object,
    default: () => ({})
  }
});
const reportVisible = ref(false);
const reportId = ref("");
const reportTitle = ref("");
const reportHotList = ref([]);
const reportLabelTextes = ref([]);
const reportHtml = ref("");
const reportType = ref(0);

const showReport = ({ hotList, labelTextes, type }) => {
  reportVisible.value = true;
  reportId.value = "";
  reportHtml.value = "";
  reportTitle.value = props.params.mainTitle;
  reportHotList.value = hotList;
  reportLabelTextes.value = labelTextes;
  reportType.value = type;
};

const hideReport = () => {
  reportVisible.value = false;
};

const setReportDetail = (item) => {
  const { id, bgTitle, report } = item;
  reportId.value = id;
  reportTitle.value = bgTitle.replace(/^关于\s*(.*)\s*的推送策略$/, "$1");
  reportHtml.value = report;
  reportVisible.value = true;
};

const handleSave = () => {
  emit("refresh");
};

defineExpose({
  setReportDetail
});
</script>

<style lang="scss" scoped>
.hot-analysis {
  position: relative;
  width: 100%;
  height: 100%;
}
</style>

<template>
  <app-container :use-channel="false" :title="['知识管理', '我的文档']">
    <div class="intel-report" ref="warpperRef" v-if="reportHtml">
      <app-report
        v-if="queryParams.businesstype === '2'"
        :doc-title="queryParams.bgTitle"
        :html="reportHtml"
        :save-btn="isShowBtn"
        :edit-btn="isShowBtn"
        @back="handleBack"
        @save="handleSaveReport"
      />
      <app-marked-report
        v-else
        :html="reportHtml"
        :save-btn="isShowBtn"
        :edit-btn="isShowBtn"
        @save="handleSave"
        @back="handleBack"
      />
    </div>
  </app-container>
</template>
<script setup>
import { aesDecrypt } from "@/utils/safety.js";
import { computed, onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { getOneReport, saveReport } from "@/api/rhfx";
import { ElMessage } from "element-plus";
defineOptions({
  name: "DocumentDetails"
});
const reportHtml = ref("");
const route = useRoute();
const router = useRouter();
const query = route.query;
const queryParams = JSON.parse(aesDecrypt(query.data));
const reportId = ref(queryParams.id);
const initData = () => {
  getOneReport(queryParams.id).then((res) => {
    reportHtml.value = res.data.report;
  });
};

const isShowBtn = computed(() => {
  return queryParams.isShare === "Y" ? false : true;
});
// console.log(isShowBtn.value);
const handleBack = () => {
  router.back();
};
const handleSave = (title, { html, isEdit, base64 }) => {
  let params = {
    id: reportId.value || "",
    status: isEdit ? "2" : "1",
    bgTitle: title,
    report: html,
    pdfbase64str: base64,
    businesstype: queryParams.businesstype
  };
  saveReport(params).then((res) => {
    reportId.value = res.data;
    ElMessage.success("保存入库成功");
  });
};

const handleSaveReport = ({ html, isEdit, base64 }) => {
  let params = {
    id: reportId.value || "",
    status: isEdit ? "2" : "1",
    bgTitle: queryParams.bgTitle,
    report: html,
    pdfbase64str: base64,
    businesstype: queryParams.businesstype
  };
  saveReport(params).then((res) => {
    reportId.value = res.data;
    ElMessage.success("保存入库成功");
  });
};
onMounted(() => {
  initData();
});
</script>
<style lang="scss" scoped>
.intel-report {
  height: 100%;
  overflow: hidden;
}
</style>

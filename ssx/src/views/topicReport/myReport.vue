<template>
  <div class="topic-report h-full overflow-auto">
    <div class="topic-report-search flex">
      <div>
        <el-form :model="form" :rules="rules" inline>
          <el-form-item label="报告来源" prop="businessType">
            <el-select
              v-model="form.businessType"
              clearable
              placeholder="请选择报告来源"
            >
              <el-option
                v-for="item in businessTypeOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>

          <el-form-item label="报告名称" prop="reportName">
            <el-input
              v-model="form.reportName"
              clearable
              placeholder="请输入报告名称"
              class="w-200"
            />
          </el-form-item>

          <el-form-item label="报告生成时间" prop="createTime">
            <div class="time-range">
              <el-date-picker
                class="w-[100px]"
                v-model="form.startTime"
                type="date"
                clearable
                placeholder="开始时间"
                :disabled-date="startDisabled"
              />
              <div class="inline-block w-[16px] text-center">-</div>
              <el-date-picker
                class="w-[100px]"
                v-model="form.endTime"
                type="date"
                clearable
                placeholder="结束时间"
                :disabled-date="endDisabled"
              />
            </div>
          </el-form-item>
        </el-form>
      </div>
      <div class="w-[150px] flex-shrink-0">
        <el-button type="primary" @click="handleQuery">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </div>
    </div>
    <div class="topic-report-list">
      <div>
        <el-button-group>
          <el-button type="primary" @click="handleBatchDownload"
            >下载</el-button
          >
          <el-button type="primary" @click="handleExport">导出列表</el-button>
        </el-button-group>
      </div>
      <app-table
        class="mt-[20px]"
        ref="tableRef"
        size="large"
        use-api
        use-page
        use-loading
        :request-fn="pageListMyReportApi"
        :request-params="params"
      >
        <app-table-column type="selection" width="55" />
        <app-table-column label="报告来源" prop="businesstypeName">
        </app-table-column>
        <app-table-column
          label="报告名称"
          prop="bgTitle"
          show-overflow-tooltip
        />
        <app-table-column label="报告生成时间" prop="createTime">
          <template #default="{ row }">
            {{ moment(row.createTime).format("YYYY-MM-DD HH:mm:ss") }}
          </template>
        </app-table-column>
        <app-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button
              link
              type="primary"
              @click="handleDetails(row)"
              :disabled="!row.id || !row.bgTitle"
              >查看</el-button
            >
            <el-button
              link
              type="primary"
              @click="handleDownload(row)"
              :disabled="!row.id || !row.bgTitle"
              >下载</el-button
            >
          </template>
        </app-table-column>
      </app-table>
    </div>
  </div>
</template>
<script setup>
import { onMounted, ref } from "vue";
import moment from "moment";
import { disabledStartTime, disabledEndTime } from "@/utils";
import {
  pageListMyReportApi,
  downloadMyBatchApi,
  exportMyReportApi,
  businessTypeApi
} from "@/api/ztbg";
import { ElMessage } from "element-plus";
import { useStore } from "vuex";
import { downloadReport } from "@/api/rhfx";
import { aesEncrypt } from "@/utils/safety";
import { useRouter } from "vue-router";
const store = useStore();
const router = useRouter();
const format = "YYYY-MM-DD";
const tableRef = ref(null);
const form = ref({
  userId: store.state.user.info.userId,
  reportName: "",
  startTime: "",
  endTime: "",
  businessType: ""
});
const rules = ref({});
const params = ref({});
const businessTypeOptions = ref([]);
const handleQuery = () => {
  params.value = {
    userId: form.value.userId,
    reportName: form.value.reportName,
    businessType: form.value.businessType,
    startTime: form.value.startTime
      ? moment(form.value.startTime).format(format)
      : "",
    endTime: form.value.endTime ? moment(form.value.endTime).format(format) : ""
  };
  tableRef.value.reload();
};

const handleExport = () => {
  exportMyReportApi("我的报告", params.value);
};

const handleReset = () => {
  form.value = {
    userId: store.state.user.info.userId,
    reportName: "",
    startTime: "",
    endTime: "",
    businessType: ""
  };
  params.value = {};
};

const startDisabled = (date) => {
  return disabledStartTime(date, form.value.endTime);
};

const endDisabled = (date) => {
  return disabledEndTime(date, form.value.startTime);
};

const handleDownload = (row) => {
  if (row.id && row.bgTitle) {
    downloadReport(row.bgTitle, row.id);
  } else {
    ElMessage.error("数据异常，下载失败");
  }
};

const handleBatchDownload = () => {
  const selectionRows = tableRef.value.getSelectionRows();
  if (selectionRows.length === 0) {
    ElMessage.error("请选择要下载的报告");
    return;
  }
  const attachmentIds = selectionRows.map((row) => row.id);
  downloadMyBatchApi("我的报告.zip", {
    list: attachmentIds
  });
};

const handleDetails = (row) => {
  if (row.id && row.bgTitle) {
    let rowData = aesEncrypt(JSON.stringify(row));
    router.push({
      name: "DocumentDetails",
      query: {
        data: rowData
      }
    });
  } else {
    ElMessage.error("数据异常，查看失败");
  }
};

const getBusinessType = () => {
  businessTypeApi().then((res) => {
    businessTypeOptions.value = res.data;
  });
};

onMounted(() => {
  handleQuery();
  getBusinessType();
});
</script>

<style lang="scss" scoped>
.w-200 {
  width: 200px !important;
}

.time-range {
  flex: 1;
  :deep(.el-date-editor.el-input, .el-date-editor.el-input__wrapper) {
    --el-date-editor-width: 145px;
    --el-input-border-color: #abc0e4;
    border-radius: 20px;
  }
  :deep(.el-range-separator) {
    padding: 0;
  }
  :deep(.el-range-input) {
    text-align: center;
    width: 45%;
  }
  :deep(.el-date-editor .el-range__icon) {
    font-size: 20px;
  }
  :deep(.el-input__inner) {
    width: 70px;
  }
}
</style>

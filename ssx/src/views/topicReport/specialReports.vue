<template>
  <div class="topic-report h-full overflow-auto">
    <div class="topic-report-search flex">
      <div>
        <el-form :model="form" :rules="rules" inline>
          <el-form-item label="报告归属单位" prop="areaId">
            <app-tax-bureau-tree v-model="form.areaId" />
          </el-form-item>

          <el-form-item label="报告名称" prop="reportName">
            <el-input
              v-model="form.reportName"
              placeholder="请输入报告名称"
              class="w-200"
            />
          </el-form-item>

          <el-form-item label="报告上传人" prop="userName">
            <el-input
              v-model="form.userName"
              placeholder="请输入报告上传人"
              clearable
              class="w-200"
            />
          </el-form-item>

          <el-form-item label="报告上传时间" prop="createTime">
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
          <el-button type="primary" @click="handleAdd">上传</el-button>
          <el-button type="primary" @click="handleBatchDownload"
            >下载</el-button
          >
          <el-button type="primary" @click="handleExport">导出列表</el-button>
          <el-button type="primary" @click="handleDelete">删除</el-button>
        </el-button-group>
      </div>

      <app-table
        class="mt-[20px]"
        ref="tableRef"
        size="large"
        use-api
        use-page
        use-loading
        :request-fn="pageListReportApi"
        :request-params="params"
      >
        <app-table-column type="selection" width="55" />
        <app-table-column
          label="报告归属单位"
          prop="areaName"
          show-overflow-tooltip
        />
        <app-table-column
          label="报告名称"
          prop="reportName"
          show-overflow-tooltip
        />
        <app-table-column label="报告上传时间" prop="createTime">
          <template #default="{ row }">
            {{ moment(row.createTime).format("YYYY-MM-DD HH:mm:ss") }}
          </template>
        </app-table-column>
        <app-table-column label="报告上传人" prop="userName" />
        <app-table-column
          label="备注"
          prop="bz"
          show-overflow-tooltip
          align="left"
        />
        <app-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button
              link
              type="primary"
              @click="handleDownload(row)"
              :disabled="!row.attachmentId || !row.reportName || !row.fileName"
              >下载</el-button
            >
          </template>
        </app-table-column>
      </app-table>
    </div>
  </div>
  <Dialog
    v-model="dialogVisible"
    @cancle="handleCancel"
    @success="handleQuery"
  />
</template>

<script setup>
import { onMounted, ref } from "vue";
import moment from "moment";
import { disabledStartTime, disabledEndTime } from "@/utils";
import {
  pageListReportApi,
  downloadFileApi,
  downloadReportApi,
  downloadBatchApi,
  deleteFileApi
} from "@/api/ztbg";
import { ElMessage, ElMessageBox } from "element-plus";
import Dialog from "./dialog.vue";
import { useStore } from "vuex";
const store = useStore();
const format = "YYYY-MM-DD";
const dialogVisible = ref(false);
const tableRef = ref(null);
const form = ref({
  areaId: store.state.user.info.areaCode,
  reportName: "",
  userName: "",
  startTime: "",
  endTime: ""
});
const rules = ref({});
const params = ref({});

const handleQuery = () => {
  params.value = {
    areaId: form.value.areaId,
    reportName: form.value.reportName,
    userName: form.value.userName,
    startTime: form.value.startTime
      ? moment(form.value.startTime).format(format)
      : "",
    endTime: form.value.endTime ? moment(form.value.endTime).format(format) : ""
  };
  tableRef.value.reload();
};

const handleReset = () => {
  form.value = {
    areaId: store.state.user.info.areaCode,
    reportName: "",
    userName: "",
    startTime: "",
    endTime: ""
  };
  params.value = {};
};

const startDisabled = (date) => {
  return disabledStartTime(date, form.value.endTime);
};

const endDisabled = (date) => {
  return disabledEndTime(date, form.value.startTime);
};

const handleAdd = () => {
  dialogVisible.value = true;
};

const handleCancel = () => {
  dialogVisible.value = false;
};

const handleDownload = (row) => {
  if (row.reportName && row.attachmentId && row.fileName) {
    const suffix = row.fileName.substring(row.fileName.lastIndexOf("."));
    downloadFileApi(`${row.reportName}${suffix}`, row.attachmentId);
  } else {
    ElMessage.error("数据异常，下载失败");
  }
};

const handleExport = () => {
  downloadReportApi("我的资料", params.value);
};

const handleBatchDownload = () => {
  const selectionRows = tableRef.value.getSelectionRows();
  if (selectionRows.length === 0) {
    ElMessage.error("请选择要下载的报告");
    return;
  }
  const attachmentIds = selectionRows
    .map((row) => row.attachmentId)
    .filter((id) => {
      return id;
    });
  downloadBatchApi("我的资料.zip", {
    list: attachmentIds
  });
};

const handleDelete = () => {
  const selectionRows = tableRef.value.getSelectionRows();
  if (selectionRows.length === 0) {
    ElMessage.error("请选择要删除的报告");
    return;
  }
  ElMessageBox.confirm("是否确认删除?", "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning"
  })
    .then(() => {
      const uuIds = selectionRows
        .map((row) => row.uuid)
        .filter((id) => {
          return id;
        });
      deleteFileApi({
        list: uuIds
      }).then((_res) => {
        ElMessage.success("删除成功");
        handleQuery();
      });
    })
    .catch(() => {});
};

onMounted(() => {
  handleQuery();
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
:deep(.el-popper) {
  max-width: calc(100% - 200px) !important;
}
</style>

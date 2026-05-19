<template>
  <app-dialog
    v-bind="$attrs"
    ref="dialogRef"
    title="报告上传"
    width="600px"
    border-radius="4px"
    :use-padding="false"
  >
    <div class="pr-[50px]">
      <el-form :model="form" ref="formRef" :rules="rules" label-width="150px">
        <el-form-item label="报告名称" prop="reportName">
          <el-input
            v-model="form.reportName"
            placeholder="请输入报告名称"
            clearable
            maxlength="200"
          />
        </el-form-item>
        <el-form-item label="归属单位" prop="areaId">
          <app-tax-bureau-tree
            style="width: 100%"
            v-model="form.areaId"
            @change="handleChangeArea"
          />
        </el-form-item>
        <el-form-item label="报告上传" prop="attachmentId">
          <app-upload v-model="form.attachmentId" />
        </el-form-item>
        <el-form-item label="备注" prop="bz">
          <el-input
            v-model="form.bz"
            type="textarea"
            :rows="5"
            placeholder="请输入备注"
            clearable
            maxlength="2000"
          />
        </el-form-item>
      </el-form>
    </div>
    <template #footer>
      <el-button type="primary" @click="handleSubmit">提交</el-button>
      <el-button @click="handleCancel">取消</el-button>
    </template>
  </app-dialog>
</template>

<script setup>
import { nextTick, ref } from "vue";
import { saveReportApi } from "@/api/ztbg";
import { ElMessage } from "element-plus";
import { useStore } from "vuex";
const store = useStore();
const emit = defineEmits(["cancle", "success"]);
const form = ref({
  areaId: store.state.user.info.areaCode,
  areaName: store.state.user.info.areaValue,
  reportName: "",
  attachmentId: "",
  bz: ""
});
setTimeout(() => {
  console.log();
}, 1000);
const formRef = ref();
const rules = ref({
  reportName: [
    {
      required: true,
      message: "请输入报告名称",
      trigger: ["blur", "input"]
    }
  ],
  attachmentId: [
    {
      required: true,
      message: "请上传报告",
      trigger: ["blur", "input"]
    }
  ],
  areaId: [
    {
      required: true,
      message: "请选择归属单位",
      trigger: ["blur", "input"]
    }
  ]
});

const handleSubmit = () => {
  formRef.value.validate((valid) => {
    if (valid) {
      saveReportApi(form.value).then((res) => {
        if (res.code === 0) {
          ElMessage.success("提交成功");
          handleCancel();
          emit("success");
        } else {
          ElMessage.error(res.msg || "提交失败");
        }
      });
    }
  });
};

const handleReset = () => {
  form.value = {
    areaId: store.state.user.info.areaCode,
    areaName: store.state.user.info.areaValue,
    reportName: "",
    attachmentId: "",
    bz: ""
  };
};

const handleChangeArea = ({ label }) => {
  form.value.areaName = label;
};

const handleCancel = () => {
  handleReset();
  emit("cancle");
};
</script>

<style lang="scss" scoped>
.gsdw-input {
  width: 360px;
  :deep(.el-input__wrapper) {
    width: 100%;
  }
}
</style>

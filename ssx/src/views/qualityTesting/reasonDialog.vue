<template>
  <app-dialog
    ref="dialogRef"
    title="填写理由"
    width="680px"
    border-radius="4px"
    :use-padding="false"
    v-model="visible"
  >
    <div class="pr-[50px]">
      <el-form :model="form" ref="formRef" label-width="100px">
        <el-form-item label="理由" prop="reason">
          <el-input
            v-model="form.reason"
            type="textarea"
            :rows="5"
            placeholder="请输入理由"
            clearable
            maxlength="2000"
          />
        </el-form-item>
      </el-form>
    </div>
    <template #footer>
      <el-button type="primary" @click="handleSubmit">确认</el-button>
      <el-button @click="handleCancel">取消</el-button>
    </template>
  </app-dialog>
</template>

<script setup>
import { ref } from "vue";
const emit = defineEmits(["success"]);
const form = ref({
  reason: ""
});

const visible = ref(false);

const open = (reason) => {
  handleReset();
  visible.value = true;
  if (reason) {
    form.value.reason = reason;
  }
};

const handleSubmit = () => {
  emit("success", form.value);
  handleCancel();
};

const handleReset = () => {
  form.value = {
    reason: ""
  };
};

const handleCancel = () => {
  handleReset();
  visible.value = false;
};

defineExpose({
  open
});
</script>

<style lang="scss" scoped>
.gsdw-input {
  width: 360px;
  :deep(.el-input__wrapper) {
    width: 100%;
  }
}
</style>

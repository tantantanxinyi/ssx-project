<template>
  <app-dialog
    v-bind="$attrs"
    v-model="dialogVisible"
    ref="dialogRef"
    width="500px"
    :use-padding="false"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <template #header>
      <div class="header">{{ isEditMode ? "编辑" : "新建" }}模板</div>
    </template>
    <el-form :model="formData" label-width="120px" :rules="rules" ref="formRef">
      <el-row>
        <el-col :span="22">
          <el-form-item label="模板名称" prop="label">
            <el-input
              placeholder="请输入模板名称"
              v-model.trim="formData.label"
              maxlength="10"
              clearable
            ></el-input>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <div class="dialog-footer text-center mb-8">
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading"
          >确定</el-button
        >
        <el-button @click="handleCancel">取消</el-button>
      </div>
    </template>
  </app-dialog>
</template>
<script setup>
import { watch, ref, computed, nextTick, toRefs } from "vue";
const emit = defineEmits(["update:modelValue", "submit"]);
const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  item: {
    type: Object,
    default: () => ({})
  },
  list: {
    type: Array,
    default: () => []
  }
});
const { item } = toRefs(props);
const formRef = ref();
const dialogVisible = ref(props.modelValue);
const submitLoading = ref(false);
const formData = ref({
  label: ""
});
const NAME_PATTERN = /^[\u4e00-\u9fa5a-zA-Z0-9]+$/;
const rules = {
  label: [
    { required: true, message: "请输入模板名称", trigger: "blur" },
    {
      validator: (_rule, value, callback) => {
        if (!NAME_PATTERN.test(value)) {
          callback(new Error("请输入中文、英文和数字"));
        } else {
          callback();
        }
      },
      trigger: "blur"
    }
  ]
};
const isEditMode = computed(() => Boolean(props.item?.bgTitle));

const initFormData = () => {
  formData.value = {
    label: item.value?.bgTitle || ""
  };
  nextTick(() => {
    formRef.value?.clearValidate();
  });
};

const handleClose = () => {
  resetForm();
  emit("update:modelValue", false);
};

const handleCancel = () => {
  dialogVisible.value = false;
};

const resetForm = () => {
  formData.value = {
    label: ""
  };
  formRef.value?.resetFields();
};

const handleSubmit = async () => {
  try {
    await formRef.value.validate();
    emit("submit", formData.value.label);
  } catch (error) {
  } finally {
    submitLoading.value = false;
  }
};

watch(
  () => props.modelValue,
  (val) => {
    dialogVisible.value = val;
    if (val) {
      initFormData();
    }
  }
);

watch(
  () => props.item,
  (newItem) => {
    formData.value.label = newItem?.bgTitle || "";
  },
  {
    immediate: true
  }
);
</script>
<style lang="scss" scoped>
.header {
  text-align: left;
  font-size: 18px;
}

:deep(.el-form-item__label) {
  font-size: 16px;
}
</style>

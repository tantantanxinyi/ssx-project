<template>
  <app-textarea
    title="输入分析提纲"
    :icon="facn"
    placeholder="请告诉我您想分析的诉求内容，如：主播、直播、MCN机构相关诉求"
    submitText="下一步"
    cancelText="清空"
    v-model="value"
    @submit="handleSubmit"
    @cancel="handleCancel"
  />
</template>

<script setup>
import { ref, watch } from "vue";
import { checkAnalysisContentApi } from "@/api/llm";
import facn from "@/assets/images/facn.png";
import { ElMessageBox, ElLoading } from "element-plus";

const emit = defineEmits(["update:modelValue", "submit", "clear"]);
const props = defineProps({
  modelValue: {
    type: String,
    default: ""
  }
});

const value = ref(props.modelValue);
let reqestLoadingInstance = null;
let loadingOptions = {
  fullscreen: true
};
const handleSubmit = async () => {
  if (!value.value) {
    return;
  }
  reqestLoadingInstance = ElLoading.service(loadingOptions);
  const { data: flag } = await checkAnalysisContentApi(value.value);
  reqestLoadingInstance && reqestLoadingInstance.close();
  if (!flag) {
    ElMessageBox.alert("输入的主题与税费诉求无关，请重新输入", "提示");
    return;
  }
  emit("update:modelValue", value.value);
  emit("submit", value.value);
};

const handleCancel = () => {
  value.value = "";
  emit("update:modelValue", value.value);
  emit("clear");
};

watch(
  () => props.modelValue,
  (newVal) => {
    value.value = newVal;
  }
);
</script>

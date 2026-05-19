<template>
  <app-marked-textarea
    title="生成分析方案"
    :icon="fayh"
    :disabled="disabled"
    :button-disabled="buttonDisabled"
    submitText="下一步"
    cancelText="修改"
    :data="dsData"
    :html="htmlValue"
    auto-scroll
    @submit="handleSubmit"
    @cancel="handleCancel"
  />
</template>

<script setup>
import { ref, watch } from "vue";
import fayh from "@/assets/images/fayh.png";
import { getPromptTemplate2 } from "@/api/prompt";
import { stopOutPut } from "@/hooks/useWebSocket";
import { useAi } from "@/hooks/useAi";
const emit = defineEmits(["update:modelValue", "submit", "clear"]);

const disabled = ref(true);
const buttonDisabled = ref(false);

const props = defineProps({
  modelValue: {
    type: String,
    default: ""
  },
  outline: {
    type: String,
    default: ""
  },
  autoRequest: {
    type: Boolean,
    default: false
  }
});

const dsData = ref({
  content: [],
  loading: false,
  error: false,
  errorMessage: ""
});

const htmlValue = ref(props.modelValue);
const handleSubmit = (html) => {
  if (!html) {
    return;
  }
  emit("submit", html);
};

const handleCancel = () => {
  disabled.value = !disabled.value;
};

const getContent = async () => {
  if (props.autoRequest) {
    if (!props.outline) {
      return;
    }
    buttonDisabled.value = true;
    let template = await getPromptTemplate2(props.outline);
    dsData.value = useAi(
      template,
      0,
      (_value, header) => {
        if (header.status === 2) {
          buttonDisabled.value = false;
        }
      },
      null,
      false
    );
  } else {
    disabled.value = true;
    buttonDisabled.value = false;
    htmlValue.value = props.modelValue;
  }
};

const stop = () => {
  stopOutPut();
};

watch(
  () => props.outline,
  () => {
    getContent();
  }
);

defineExpose({
  stop
});
</script>

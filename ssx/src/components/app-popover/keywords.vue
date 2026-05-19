<template>
  <app-popover ref="popoverRef">
    <template #label>
      <span v-bind="$attrs"
        >数据检索<el-icon :style="{ top: '2px' }"
          ><CaretBottom class="icon" /></el-icon
      ></span>
    </template>
    <div class="app-keywords">
      <el-input
        v-model.trim="inputValue"
        placeholder="请输入关键字"
        clearable
        style="width: 360px"
        @clear="handleClear"
        @keyup.enter="onComfirm"
      />
      <el-button class="btn" @click="onComfirm">确认</el-button>
    </div>
  </app-popover>
</template>

<script setup>
import { ref, watch } from "vue";
import { CaretBottom } from "@element-plus/icons-vue";
const emit = defineEmits(["update:modelValue", "change"]);
const props = defineProps({
  modelValue: {
    type: String,
    default: ""
  }
});

const popoverRef = ref();
const inputValue = ref("");

const onComfirm = () => {
  emit("update:modelValue", inputValue.value);
  emit("change");
  popoverRef.value.close();
};

const handleClear = () => {
  inputValue.value = "";
  emit("update:modelValue", inputValue.value);
};

watch(
  () => props.modelValue,
  (val) => {
    inputValue.value = val;
  },
  { immediate: true }
);
</script>
<style lang="scss" scoped>
.app-keywords {
  width: 440px;
  .btn {
    margin-left: 15px;
  }
}
</style>

<template>
  <div class="app-textarea" :class="cls">
    <div class="app-textarea-top">
      <div class="app-textarea-header text-primary">
        <img :src="icon" v-if="icon" />
        <span>{{ title }}</span>
      </div>
      <div class="app-textarea-body" ref="textareaRef">
        <div class="avator" v-if="useAvator">
          <img src="@/assets/images/avator.png" />
        </div>
        <el-input
          type="textarea"
          :disabled="disabled"
          v-model="currentValue"
          resize="none"
          :placeholder="placeholder"
          @keydown.enter="handleEnter"
          @change="handleChange"
        />
      </div>
    </div>
    <div class="app-textarea-footer">
      <slot name="footer">
        <div class="textarea-btns">
          <a
            href="javascript:;"
            class="custom-pt-button primary"
            :class="cls"
            @click="handleSubmit"
            >{{ submitText }}</a
          >
          <a
            href="javascript:;"
            class="custom-pt-button"
            :class="cls"
            @click="handleCancel"
            >{{ cancelText }}</a
          >
        </div>
      </slot>
    </div>
  </div>
</template>

<script setup>
import { watch, ref, computed, nextTick } from "vue";
const textareaRef = ref();
const props = defineProps({
  title: {
    type: String,
    default: ""
  },
  icon: {
    type: String,
    default: ""
  },
  useAvator: {
    type: Boolean,
    default: false
  },
  submitText: {
    type: String,
    default: "确认"
  },
  cancelText: {
    type: String,
    default: "取消"
  },
  autoScroll: {
    type: Boolean,
    default: false
  },
  modelValue: {
    type: String
  },
  disabled: {
    type: Boolean,
    default: false
  },
  buttonDisabled: {
    type: Boolean,
    default: false
  },
  placeholder: {
    type: String,
    default: ""
  }
});

const emit = defineEmits(["submit", "cancel", "update:modelValue"]);

const currentValue = ref(props.modelValue);

const cls = computed(() => {
  if (props.buttonDisabled) {
    return "disabled";
  }
  return "";
});

const handleSubmit = () => {
  if (props.buttonDisabled) {
    return;
  }
  emit("submit");
};

const handleCancel = () => {
  if (props.buttonDisabled) {
    return;
  }
  emit("cancel");
};

const handleCommand = (index) => {
  if (props.disabled) {
    return;
  }
  emit("submit", index);
};

const handleChange = () => {
  emit("update:modelValue", currentValue.value);
};

const handleEnter = (e) => {
  const isCtrlEnter = e.ctrlKey || e.metaKey;
  const isEnter =
    !isCtrlEnter &&
    (e.key === "Enter" || e.code === "Enter" || e.keyCode === 13);
  if (isEnter) {
    e.preventDefault();
    emit("update:modelValue", currentValue.value);
    handleSubmit();
  } else if (isCtrlEnter) {
    const textarea = e.target;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const value = currentValue.value;
    currentValue.value =
      value.substring(0, start) + "\n" + value.substring(end);
    nextTick(() => {
      textarea.setSelectionRange(start + 1, end + 1);
    });
  }
};

const handleAutoScroll = () => {
  const root = textareaRef.value.querySelector(
    ".el-textarea > .el-textarea__inner"
  );
  const scrollHeight = root.scrollHeight;
  const height = root.clientHeight;
  if (scrollHeight > height) {
    root.scrollTop = scrollHeight - height;
  }
};

watch(
  () => props.modelValue,
  () => {
    currentValue.value = props.modelValue;
    if (props.autoScroll && props.disabled) {
      handleAutoScroll();
    }
  }
);
</script>

<style lang="scss" scoped>
.app-textarea {
  border-radius: 8px 8px 0 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  &.is-disabled {
    .left-button,
    .right-button {
      opacity: 0.8;
      cursor: not-allowed;
    }
  }
  &-top {
    flex: 1;
    overflow: auto;
    display: flex;
    flex-direction: column;
    background: linear-gradient(
      180deg,
      rgba(227, 231, 255, 1) 0%,
      rgba(255, 255, 255, 1) 50px
    );
  }
  &-header {
    width: 100%;
    height: 50px;
    line-height: 50px;
    border-radius: 8px 8px 0 0;
    font-size: 20px;
    text-align: center;
    img {
      margin-right: 10px;
      vertical-align: -2px;
    }
  }
  &-body {
    flex: 1;
    padding: 0 20px;
    display: flex;
    .avator {
      width: 36px;
    }
    :deep(.el-textarea__inner) {
      font-size: 16px;
      box-shadow: none;
      color: #1b2337;
      height: 100%;
    }
    :deep(.el-textarea.is-disabled) {
      .el-textarea__inner {
        background-color: transparent;
        cursor: text;
        color: #1b2337;
      }
    }
  }
  &-footer {
    padding: 30px 20px 10px;
    .textarea-btns {
      height: 38px;
      text-align: center;
    }
  }
}
</style>

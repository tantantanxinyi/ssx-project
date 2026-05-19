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
        <div
          v-if="!html.length"
          ref="coreRef"
          :class="{ content: true }"
          :contentEditable="contentEditable"
          tabindex="0"
          @keydown.enter="handleEnter"
        >
          <div class="app-report-core">
            <app-marked
              :error="dsData.error"
              :content="dsData.content"
              :loading="dsData.loading"
              :error-message="dsData.errorMessage"
              :scroll-root="scrollRoot"
              ref="markedRef"
            />
          </div>
        </div>

        <div
          v-else
          ref="coreRef"
          :class="{ 'app-report-core': true }"
          :contentEditable="contentEditable"
          v-html="html"
          tabindex="0"
          @keydown.enter="handleEnter"
        ></div>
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
import { ref, computed } from "vue";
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
  },
  data: {
    type: Object,
    default: () => {}
  },
  html: {
    type: String,
    default: ""
  }
});

const contentEditable = ref(false);
const emit = defineEmits(["submit", "cancel"]);

const coreRef = ref();
const markedRef = ref();

const dsData = computed(() => {
  return props.data;
});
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
  const html = props.html ? coreRef.value.innerHTML : markedRef.value.getHtml();
  emit("submit", html);
};

const handleCancel = () => {
  if (props.buttonDisabled) {
    return;
  }
  contentEditable.value = !contentEditable.value;
  emit("cancel");
};

const handleEnter = (e) => {
  e.preventDefault();
  e.stopPropagation();
  const isCtrlEnter = e.ctrlKey || e.metaKey;
  if (!isCtrlEnter) {
    handleSubmit();
  } else {
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount) return;
    const range = sel.getRangeAt(0);
    range.deleteContents();
    const br = document.createElement("br");
    range.insertNode(br);
    range.setStartAfter(br);
    range.setEndAfter(br);
    sel.removeAllRanges();
    sel.addRange(range);
  }
};

const scrollRoot = computed(() => {
  if (coreRef.value) {
    return coreRef.value;
  }
  return null;
});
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
    overflow: hidden;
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
    width: 100%;
    flex: 1;
    padding: 0 20px;
    display: flex;
    height: calc(100% - 50px);
    overflow: hidden;
    .avator {
      width: 36px;
    }
    .content {
      overflow: auto;
      width: 100%;
      height: 100%;
      font-size: 16px;
      box-shadow: none;
      color: #1b2337;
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

<template>
  <div class="app-report no-title">
    <div
      ref="coreRef"
      :class="{ 'app-report-core': true, editable: contentEditable }"
      :contentEditable="contentEditable"
      v-if="template"
    >
      <div class="app-report-items">
        <app-marked
          :error="dsData.error"
          :content="dsData.content"
          :loading="dsData.loading"
          :reasoning-content="dsData.reasoningContent"
          :error-message="dsData.errorMessage"
          :scroll-root="scrollRoot"
          ref="markedRef"
        />
      </div>
    </div>
    <div
      ref="coreRef"
      :class="{ 'app-report-core': true, editable: contentEditable }"
      :contentEditable="contentEditable"
      v-else
      v-html="html"
    ></div>

    <div class="app-report-buttons">
      <div class="custom-pt-button" v-if="backBtn" @click="back">返回</div>
      <div
        v-if="saveBtn"
        class="custom-pt-button primary"
        :class="{ disabled: disabledButton }"
        @click="savePdf"
      >
        保存入库
      </div>
      <div
        v-if="editBtn"
        class="custom-pt-button"
        :class="{ disabled: disabledButton }"
        @click="editDoc"
      >
        <span>{{ contentEditable ? "完成编辑" : "在线编辑" }}</span>
      </div>

      <el-dropdown placement="bottom" trigger="click" @command="handleCommand">
        <div class="custom-pt-button" :class="{ disabled: disabledButton }">
          导出文档
        </div>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item
              v-for="item in exportTypeList"
              :key="item.value"
              :command="item.value"
              >{{ item.label }}</el-dropdown-item
            >
          </el-dropdown-menu>
        </template>
      </el-dropdown>
      <div
        v-if="retryBtn && !html"
        class="custom-pt-button"
        @click="handleRetry"
      >
        {{ !dsData.finished ? "中止" : "重试" }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { nextTick, ref, computed, watch, onBeforeUnmount } from "vue";
import { ElLoading } from "element-plus";
import { historySave } from "@/api/rdbz";
import { useAi } from "@/hooks/useAi";
import { exportHtml } from "@/utils";
const props = defineProps({
  saveBtn: {
    type: Boolean,
    default: true
  },
  backBtn: {
    type: Boolean,
    default: true
  },
  editBtn: {
    type: Boolean,
    default: true
  },
  retryBtn: {
    type: Boolean,
    default: true
  },
  type: {
    //ds or sp
    type: Number,
    default: 0
  },
  template: {
    type: String,
    default: ""
  },
  html: {
    //有html 编辑  没有则使用模板生成
    type: String,
    default: ""
  }
});

const emits = defineEmits(["save", "back"]);
const exportTypeList = ref([
  {
    label: "导出为PDF",
    value: 0
  },
  {
    label: "导出为WORD",
    value: 1
  }
]);
const coreRef = ref();
const markedRef = ref();
const contentEditable = ref(false);
const isEdit = ref(false);

const dsData = ref({
  content: [],
  loading: true,
  error: false,
  errorMessage: ""
});

const disabledButton = computed(() => {
  if (props.html) {
    return false;
  }
  return !dsData.value.finished;
});

const scrollRoot = computed(() => {
  if (coreRef.value) {
    return coreRef.value;
  }
  return null;
});

const editDoc = () => {
  if (disabledButton.value) {
    return;
  }
  contentEditable.value = !contentEditable.value;
  isEdit.value = true;
};

const handleCommand = (index) => {
  if (index === 0) {
    exportPdf();
  } else {
    exportWord();
  }
};

const handleRetry = () => {
  if (!dsData.value.finished) {
    dsData.value.stop && dsData.value.stop();
  } else {
    init();
  }
};

const getTitle = () => {
  let contentTitle = "";
  const $title = coreRef.value.querySelector(
    ".app-report-core .app-marked > .marked *:first-child"
  );
  if ($title) {
    contentTitle = $title.innerText.replace(/\s/g, "");
  } else {
    //兼容老版本存入的报告
    const $title = coreRef.value.querySelector(".app-report-title");
    if ($title) {
      contentTitle = $title.innerText;
    } else {
      contentTitle = coreRef.value.children[0].innerText;
    }
  }
  return contentTitle;
};

const getClone = () => {
  const clone = coreRef.value.cloneNode(true);
  const reasoning = clone.querySelector(".marked-reasoning");
  if (reasoning) {
    const reasoningParent = reasoning.parentNode;
    reasoningParent.removeChild(reasoning);
  }
  const width = 595;
  clone.style.width = width + "px";
  const reportTitle = clone.querySelector(".app-report-title");
  if (!reportTitle) {
    //.app-marked > .marked  > *:nth-child(1)  导出word 样式无效，通过行内样式居中
    const $title = clone.querySelector(
      ".app-report-core .app-marked > .marked *:first-child"
    );
    if ($title) {
      $title.style.textAlign = "center";
    }
  }
  document.body.appendChild(clone);
  return clone;
};

const getHtml = (clone) => {
  const marked = clone.querySelector(".app-marked");
  return marked
    ? clone.querySelector(".app-marked").outerHTML
    : `<div class='app-marked'>${clone.innerHTML}</div>`;
};

const getPdf = (fn) => {
  const loadingInstance = ElLoading.service({
    fullscreen: true
  });
  nextTick(async () => {
    const contentTitle = getTitle();
    const clone = getClone();
    exportHtml(
      getHtml(clone),
      contentTitle,
      "pdf",
      //有fn 表示需要返回base64
      !fn
    ).then((base64) => {
      document.body.removeChild(clone);
      loadingInstance.close();
      if (fn) {
        fn(base64);
      }
    });
  });
};

const getWord = () => {
  const loadingInstance = ElLoading.service({
    fullscreen: true
  });
  nextTick(async () => {
    const clone = getClone();
    exportHtml(getHtml(clone), getTitle(), "word").then(() => {
      document.body.removeChild(clone);
      loadingInstance.close();
    });
  });
};

const exportPdf = () => {
  if (disabledButton.value) {
    return;
  }
  contentEditable.value = false;
  //先把编辑状态关了再导出，去掉编辑的样式
  getPdf();
};

const savePdf = () => {
  if (disabledButton.value) {
    return;
  }
  contentEditable.value = false;
  getPdf((base64) => {
    emits("save", getTitle(), {
      html: props.html ? coreRef.value.innerHTML : markedRef.value.getHtml(),
      isEdit: isEdit.value,
      base64: base64.replace(/data\:application\/pdf\;base64\,/, "")
    });
    isEdit.value = false;
  });
};

const exportWord = () => {
  if (disabledButton.value) {
    return;
  }
  contentEditable.value = false;
  getWord();
};

const back = () => {
  dsData.value.stop && dsData.value.stop();
  emits("back");
};

const init = async () => {
  if (props.html) {
    return;
  }
  historySave(2, "税诉析-生成报告")
    .then(async ({ code }) => {
      if (code === 0) {
        dsData.value = await useAi(
          props.template,
          props.type,
          (_value, header) => {
            if (header.status === 2) {
              dsData.value.content.push(
                `\n\n *** \n\n 本报告由智能诉求分析平台 "税诉析" 基于${
                  props.type == 0 ? "星火" : "deepseek"
                }提供`
              );
            }
          },
          null,
          true
        );
      }
    })
    .catch(() => {
      emits("back");
    });
};

onBeforeUnmount(() => {
  dsData.value.stop && dsData.value.stop();
});

watch(
  () => props.template,
  (val) => {
    if (val) {
      init();
    }
  },
  {
    immediate: true
  }
);
</script>

<style lang="scss">
@use "@/assets/style/report.scss";
</style>

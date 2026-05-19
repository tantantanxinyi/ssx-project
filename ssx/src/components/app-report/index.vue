<template>
  <div class="app-report" :class="{ 'no-title': !title }">
    <div
      v-html="html"
      v-if="html"
      ref="coreRef"
      :class="{ 'app-report-core': true, editable: contentEditable }"
      :contentEditable="contentEditable"
    ></div>
    <div
      v-else
      ref="coreRef"
      :class="{ 'app-report-core': true, editable: contentEditable }"
      :contentEditable="contentEditable"
    >
      <h1 class="app-report-title" v-if="title">
        {{ title }}
      </h1>
      <div v-if="subtitle" class="app-report-subtitle">（{{ subtitle }}）</div>
      <div class="app-report-items">
        <slot></slot>
      </div>
    </div>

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
    </div>
  </div>
</template>

<script setup>
import { nextTick, ref, toRefs } from "vue";
import { ElLoading } from "element-plus";
import { exportHtml } from "@/utils";
const props = defineProps({
  docTitle: {
    type: String,
    default: ""
  },
  docSubtitle: {
    type: String
  },
  disabledButton: {
    type: Boolean,
    default: false
  },
  saveBtn: {
    type: Boolean,
    default: true
  },
  html: {
    type: String,
    default: ""
  },
  backBtn: {
    type: Boolean,
    default: true
  },
  markedContent: {
    content: "",
    default: ""
  },
  editBtn: {
    type: Boolean,
    default: true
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
const contentEditable = ref(false);
const isEdit = ref(false);

const {
  docTitle: title,
  docSubtitle: subtitle,
  disabledButton,
  saveBtn
} = toRefs(props);

const editDoc = () => {
  if (disabledButton.value) {
    return;
  }
  contentEditable.value = !contentEditable.value;
  isEdit.value = true;
};

const handleCommand = (index) => {
  if (index === 0) {
    exportDoc();
  } else {
    exportWord();
  }
};

const getTitle = () => {
  let contentTitle = "";
  if (title.value) {
    if (subtitle.value) {
      contentTitle = `${title.value}（${subtitle.value}）`;
    } else {
      contentTitle = title.value;
    }
  } else {
    const $title = coreRef.value.querySelector(
      ".app-report-items:first-child > .app-marked > .marked *:first-child"
    );
    contentTitle = $title.innerText.replace(/\s/g, "");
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
  return `<div class='app-marked'>${clone.innerHTML.replace(/app-marked/g, "")}</div>`;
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

const exportDoc = () => {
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
    emits("save", {
      html: coreRef.value.innerHTML,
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
  emits("back");
};
</script>

<style lang="scss">
@use "@/assets/style/report.scss";
</style>

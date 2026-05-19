<template>
  <el-dialog
    :title="title"
    width="1000px"
    v-bind="$attrs"
    @opened="init"
    :close-on-click-modal="false"
  >
    <div class="pdf-preview-core">
      <div class="pdf-preview" ref="rootRef"></div>
    </div>
  </el-dialog>
</template>

<script setup>
import { nextTick, ref } from "vue";
import * as pdfjs from "pdfjs-dist";
// 设置 worker 路径
pdfjs.GlobalWorkerOptions.workerSrc = "pdf/pdf.worker.js";
const props = defineProps({
  src: {
    type: String,
    default: ""
  },
  title: {
    type: String,
    default: ""
  }
});

const rootRef = ref();

const init = () => {
  let scale = 0;
  let canvasHeight = 0;
  let canvasWidth = 0;
  nextTick(() => {
    rootRef.value.innerHTML = "";
    const loadingTask = pdfjs.getDocument(props.src);
    loadingTask.promise.then(async (pdf) => {
      const numPages = pdf.numPages;
      //页数大于0 就会有滚动条 需要把滚动条的宽度减掉
      const diff = numPages > 0 ? 10 : 0;
      for (let t = 0; t < numPages; t++) {
        const page = await pdf.getPage(t + 1);
        //以第一页的大小为准，后续页码不再计算
        if (!canvasWidth && !canvasHeight && !scale) {
          //先拿倒pdf原始宽高
          const { width, height } = page.getViewport({ scale: 1 });
          //根据根节点的高度 计算出canvas的宽高
          canvasWidth = rootRef.value.offsetWidth - diff;
          canvasHeight = canvasWidth / (width / height);
          scale = canvasWidth / width;
        }
        // 创建 canvas 元素
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");
        canvas.height = canvasHeight;
        canvas.width = canvasWidth;
        //拿缩放比例 重新设置pdf的宽高
        const viewport = page.getViewport({ scale: scale });
        rootRef.value.appendChild(canvas);
        const renderContext = {
          canvasContext: context,
          viewport: viewport
        };
        page.render(renderContext);
      }
    });
  });
};
</script>

<style lang="scss" scoped>
.pdf-preview-core {
  padding: 10px;
  background-color: #525659;
  overflow-y: auto;
  overflow-x: hidden;
  width: 100%;
  height: 800px;
  &::-webkit-scrollbar {
    width: 10px;
    height: 10px;
    border-radius: 0;
  }
  &::-webkit-scrollbar-track {
    border-radius: 0;
  }
  &::-webkit-scrollbar-thumb {
    border-radius: 0;
  }
}
.pdf-preview {
  :deep(canvas) {
    display: block;
    margin-bottom: 10px;
    &:last-child {
      margin-bottom: 0;
    }
  }
}
</style>

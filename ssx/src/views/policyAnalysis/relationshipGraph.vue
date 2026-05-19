<template>
  <div class="w-full h-full">
    <app-loading v-if="loading"></app-loading>
    <MindMap
      v-else
      :data="mindData"
      :custom-render="customRender"
      ref="mindMapRef"
      :depth="1"
      @click="toDetail"
    ></MindMap>
    <el-image-viewer
      v-if="showPreview"
      :url-list="srcList"
      @close="showPreview = false"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, onActivated, nextTick, computed } from "vue";
import { useRouter } from "vue-router";
import { aesEncrypt } from "@/utils/safety.js";
import MindMap from "../components/mindMap.vue";
import { getTaxFileAtlasApi, getOneTaxFileApi } from "@/api/zcfx";
import { colors } from "@/utils/common";

const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  }
});

const router = useRouter();
const rootTopic = ref("");
const base = import.meta.env.VITE_APP_BASE;
const showPreview = ref(false);
const srcList = ref([]);
// 思维导图数据转换
const mindData = ref({});
const mindMapRef = ref();
const images = ref([]);
const imageSizeMap = ref({});
const loading = ref(true);

const hasDetailTopic = (node) => {
  return (
    node.topic &&
    (/'''(.+?)'''/.test(node.topic) || node.topic === mindData.value.meta.name)
  );
};

const getDetailTopic = (node) => {
  if (hasDetailTopic(node)) {
    let regexp = /'''(.+?)'''/;
    let match = node.topic.match(regexp);
    if (match?.length > 0) {
      return match[1];
    } else {
      return rootTopic.value;
    }
  }
  return "";
};

const useImage = (node) => {
  if (node.topic.endsWith(".png")) {
    return `${base}mind/${node.topic}`;
  }
  return "";
};

const customRender = (_jm, element, node) => {
  let topic = node.topic;
  let style = "";
  if (node.data.color) {
    style += `color: ${node.data.color};`;
  }
  if (node.data.backgroundColor) {
    style += `background-color: ${node.data.backgroundColor};`;
  }
  if (node.topic === mindData.value.meta.name) {
    style += `cursor: pointer;`;
  }
  if (hasDetailTopic(node) && node.topic !== mindData.value.meta.name) {
    topic = node.topic.replace(
      /'''(.+?)'''/g,
      '<span style="color:red; cursor: pointer">$1</span>'
    );
  }
  const url = useImage(node);
  if (url) {
    const maxWidth = 120;
    const maxHeight = 120;
    let style2 = "";
    const { width, height } = imageSizeMap.value[url] || {};
    if (width && height) {
      const scale = Math.min(maxWidth / width, maxHeight / height);
      style2 = `width: ${width * scale}px; height: ${height * scale}px;`;
    }
    topic = `<div class='mind-node-has-image' style="${style2}"><img src='${url}' data-src='${url}' class='mind-image' /></div>`;
  }
  element.innerHTML = `<div class='node-item' style="${style}">${topic.replace(
    /\n/g,
    "<br/>"
  )}</div>`;
  return true;
};

const handleDirection = (obj) => {
  const childDataLength = Math.ceil(obj.children.length / 2);
  const directionData = obj.children.map((item, index) => {
    if (index < childDataLength) {
      return { ...item, direction: "left" };
    } else {
      return { ...item, direction: "right" };
    }
  });
  return directionData;
};

const toDetail = (node) => {
  const image = useImage(node);
  if (image) {
    srcList.value = [image];
    showPreview.value = true;
    dispatchCustomEvent();
    return;
  }
  if (hasDetailTopic(node)) {
    let topic = getDetailTopic(node);
    getOneTaxFileApi(topic).then(({ data }) => {
      if (data) {
        let row = data;
        const {
          id,
          measureList: measuresName,
          publishTime: filePublishTime,
          title: mainTitle
        } = row;
        const { startTime, endTime, labels, parentName, parentCode, taxType } =
          props.params;
        const detail = {
          startTime,
          endTime,
          labels: [
            ...labels,
            {
              code: "tax_type_second",
              value: taxType
            }
          ],
          parentName,
          parentCode,
          id,
          measuresName,
          filePublishTime,
          mainTitle
        };
        let nodeDetail = aesEncrypt(JSON.stringify(detail));
        dispatchCustomEvent();
        nextTick(() => {
          router.push({
            name: "TaxTypeDetail",
            query: {
              data: nodeDetail
            }
          });
        });
      }
    });
  }
};

const handleMindData = (obj, depth = 0) => {
  // // 如果对象有 content 属性，将其改为 topic
  if (obj.hasOwnProperty("content")) {
    obj.topic = obj.content; // 将 content 的值赋给 topic
    delete obj.content; // 删除 content 属性
  }
  let color = colors[depth % colors.length];
  obj.backgroundColor = color.backgroundColor;
  obj.color = color.color;
  if (obj.topic.endsWith(".png")) {
    images.value.push(obj.topic);
  }
  // 递归处理 children
  if (obj.children && Array.isArray(obj.children)) {
    obj.children = obj.children.map((child) => {
      return handleMindData(child, depth + 1);
    });
  }
  return obj;
};

const dispatchCustomEvent = () => {
  //阻止点击图后的拖拽动作
  const event = new MouseEvent("mouseup", {
    view: window,
    bubbles: true,
    cancelable: true
  });
  const inner = document.querySelector(".jsmind-inner");
  inner.dispatchEvent(event);
};

const getImageSize = async () => {
  const result = {};
  for (let t = 0; t < images.value.length; t++) {
    const url = images.value[t];
    const src = `${base}mind/${url}`;
    const img = new Image();
    img.src = src;
    await new Promise((resolve, reject) => {
      img.onload = () => {
        result[src] = { width: img.width, height: img.height };
        resolve();
      };
      img.onerror = reject;
    });
  }
  imageSizeMap.value = result;
};

onMounted(() => {
  loading.value = true;
  getTaxFileAtlasApi(props.params.taxType).then(async ({ data }) => {
    if (data && data.length) {
      let row = data[0];
      let result = handleMindData(row);
      await getImageSize();
      loading.value = false;
      //初始化节点需要替换为前面传过来的税种，跳转提交时候需要还原为详细税法
      rootTopic.value = result.topic;
      result.topic = props.params.taxType;
      let directionResult = handleDirection(result);
      const metaData = Object.assign(result, { children: directionResult });
      mindData.value = {
        meta: {
          name: result.topic
        },
        format: "node_tree",
        data: metaData
      };
    } else {
      loading.value = false;
    }
  });
});

const layout = () => {
  nextTick(() => {
    mindMapRef.value.layout();
  });
};

defineExpose({
  layout
});

//TaxTypeDetails 加了缓存，如果是点击的思维导图跳转，再返回到这个页面，思维导图的拖动事件没有注销，不点击就可以拖拽
//所以 手动触发一下 mouseup事件
onActivated(() => {
  layout();
});
</script>

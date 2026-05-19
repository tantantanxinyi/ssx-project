<template>
  <div class="w-full h-full">
    <app-loading v-if="loading" />
    <MindMap v-else :data="mindData" :custom-render="customRender"></MindMap>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { colors } from "@/utils/common";
import MindMap from "../components/mindMap.vue";
import { getTaxFileMindMapApi } from "@/api/zcfx";

const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  }
});

// 思维导图数据转换
const mindData = ref({});
const loading = ref(false);
const customRender = (jm, element, node) => {
  let style = "";
  if (node.data.color) {
    style += `color: ${node.data.color || "#666"};`;
  }
  if (node.data.backgroundColor) {
    style += `background-color: ${node.data.backgroundColor || "#fff"};`;
  }
  if (node.topic === mindData.value.meta.name) {
    style += `cursor: pointer;`;
  }
  element.innerHTML = `<div class='node-item' style="${style}">${node.topic.replace(
    /\n/g,
    "<br/>"
  )}</div>`;
  return true;
};

const handleMindData = (obj, depth = 0) => {
  if (obj.hasOwnProperty("content")) {
    obj.topic = obj.content;
    delete obj.content;
  }

  let color = colors[depth % colors.length];
  obj.backgroundColor = color.backgroundColor;
  obj.color = color.color;
  if (obj.children && Array.isArray(obj.children)) {
    obj.children = obj.children.map((child) => {
      return handleMindData(child, depth + 1);
    });
  }
  return obj;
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

onMounted(() => {
  loading.value = true;
  getTaxFileMindMapApi(props.params.mainTitle).then(({ data }) => {
    loading.value = false;
    if (data && data.length) {
      let row = data[0];
      let result = handleMindData(row);
      let directionResult = handleDirection(result);
      const metaData = Object.assign(result, { children: directionResult });
      mindData.value = {
        meta: {
          name: result.topic
        },
        format: "node_tree",
        data: metaData
      };
    }
  });
});
</script>

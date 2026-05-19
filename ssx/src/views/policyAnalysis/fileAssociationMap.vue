<template>
  <div class="w-full h-full">
    <MindMap
      :data="mindData"
      :custom-render="customRender"
      ref="mindMapRef"
      @click="toDetail"
    ></MindMap>
  </div>
</template>

<script setup>
import { ref, watch } from "vue";
import MindMap from "../components/mindMap.vue";
import { colors } from "@/utils/common";

const props = defineProps({
  data: {
    type: Object,
    default: () => {}
  },
  params: {
    type: Object,
    default: () => {}
  }
});

// 思维导图数据转换
const mindData = ref({});
const mindMapRef = ref();

const resize = () => {
  mindMapRef.value.layout();
};

const toDetail = (node) => {
  if (node.data.fileUrl) {
    window.open(node.data.fileUrl, "_blank");
  }
};

const customRender = (_jm, element, node) => {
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
  if (node.data.fileUrl) {
    style += `cursor: pointer;`;
  }
  element.innerHTML = `<div class='node-item' style="${style}">${node.topic}</div>`;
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

const handleData = (data) => {
  let groupedByType = {};

  data.forEach((item) => {
    const type = item.fileRelation;
    if (!groupedByType[type]) {
      groupedByType[type] = [];
    }
    groupedByType[type].push({
      topic: item.title,
      id: item.id,
      fileUrl: item.fileUrl || ""
    });
  });

  // 转换为目标格式
  const result = Object.keys(groupedByType).map((type, index) => ({
    topic: type,
    id: `group-${index + 1}`,
    children: groupedByType[type]
  }));

  return result;
};

watch(
  () => props.data,
  () => {
    if (props.data && props.data.length) {
      const result = {
        children: handleData(props.data),
        id: props.params.id,
        topic: props.params.mainTitle
      };
      const res = handleMindData(result);
      mindData.value = {
        meta: {
          name: props.params.mainTitle
        },
        format: "node_tree",
        data: res
      };
    }
  },
  { immediate: true, deep: true }
);

defineExpose({
  resize
});
</script>

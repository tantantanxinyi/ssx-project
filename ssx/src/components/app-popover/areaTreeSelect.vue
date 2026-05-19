<template>
  <el-tree-select
    v-model="areaValue"
    :node-key="nodeKey"
    :highlight-current="highlightCurrent"
    :data="data"
    :props="treePropsComputed"
    :expand-on-click-node="expandOnClickNode"
    :check-strictly="checkStrictly"
    :placeholder="placeholder"
    :default-expanded-keys="defaultExpandedKeys"
    @node-click="handleNodeClick"
  />
</template>

<script setup>
import { computed, toRefs } from "vue";
import { cloneDeep } from "lodash";
import { flattenTree, labelMapToArray } from "@/utils/labels";
import { getParentInfo, getFullAreaArray } from "@/utils/common";
const props = defineProps({
  modelValue: {
    type: [String, Number],
    default: ""
  },
  data: {
    type: Array,
    default: () => []
  },
  treeProps: {
    type: Object,
    default: () => ({
      label: "value",
      id: "id",
      children: "children"
    })
  },
  nodeKey: {
    type: String,
    default: "id"
  },
  expandOnClickNode: {
    type: Boolean,
    default: false
  },
  checkStrictly: {
    type: Boolean,
    default: true
  },
  defaultExpandedKeys: {
    type: Array,
    default: () => []
  },
  highlightCurrent: {
    type: Boolean,
    default: true
  },
  placeholder: {
    type: String,
    default: "请选择"
  }
});

const {
  modelValue,
  data,
  treeProps,
  nodeKey,
  expandOnClickNode,
  checkStrictly,
  defaultExpandedKeys
} = toRefs(props);

const emit = defineEmits(["update:modelValue", "change"]);

const treePropsComputed = computed(() => treeProps.value);

const areaValue = computed({
  get() {
    return modelValue.value;
  },
  set(value) {
    emit("update:modelValue", value);
  }
});

const flattenTreeData = computed(() => flattenTree(data.value));

const handleNodeClick = (item, node) => {
  let parentInfo = getParentInfo(item);
  let data = cloneDeep(item);
  let fullFormatValue = getFullAreaArray([data]);
  let fullFormatValueLabels = labelMapToArray(
    fullFormatValue.length ? fullFormatValue[0] : {}
  );
  areaValue.value = data.id;
  emit("update:modelValue", data.id);
  emit(
    "change",
    data,
    parentInfo,
    cloneDeep(node.parent.data),
    fullFormatValue,
    fullFormatValueLabels
  );
};
</script>

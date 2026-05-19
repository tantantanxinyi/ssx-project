<template>
  <app-popover ref="popoverRef">
    <template #label>
      <span
        >{{ label
        }}<el-icon :style="{ top: '2px' }"><CaretBottom class="icon" /></el-icon
      ></span>
    </template>
    <div class="app-area-select">
      <el-tree
        node-key="id"
        highlight-current
        :data="treeData"
        :props="treeProps"
        :expand-on-click-node="false"
        :default-expanded-keys="expandedKeys"
        @node-click="handleNodeClick"
      />
    </div>
  </app-popover>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { useStore } from "vuex";
import { area_default, getParentInfo, getFullAreaArray } from "@/utils/common";
import { flattenTree, getLastLevelArea } from "@/utils/labels";
import { CaretBottom } from "@element-plus/icons-vue";

const emit = defineEmits(["update:modelValue", "change"]);
const props = defineProps({
  modelValue: {
    type: Array,
    default: [area_default()]
  },
  fullFormat: {
    type: Boolean,
    default: false
  }
});

const store = useStore();
const treeProps = {
  label: "value",
  id: "id",
  children: "children"
};

const popoverRef = ref();

const treeData = computed(() => {
  return store.state.areaTree.data;
});

const label = ref(treeData.value ? treeData.value[0].value : "地域");

const flattenTreeData = flattenTree(treeData.value);

const getLabelById = (area) => {
  if (!area?.length) {
    label.value = treeData.value[0].value;
  } else {
    let lastLevleArea = getLastLevelArea(area[0]);
    label.value = lastLevleArea.value;
  }
};

const handleNodeClick = (item, node) => {
  label.value = item[treeProps.label];
  let areaLabels = getFullAreaArray([item]);
  let parentInfo = getParentInfo(item);
  emit("update:modelValue", areaLabels);
  emit("change", areaLabels, item, parentInfo);
  popoverRef.value.close();
};

const expandedKeys = computed(() => {
  if (treeData.value && treeData.value.length == 1) {
    return [treeData.value[0][treeProps.id]];
  }
  return [];
});

watch(
  () => props.modelValue,
  (val) => {
    getLabelById(val);
  },
  { immediate: true }
);
</script>

<style lang="scss" scoped>
.app-area-select {
  max-height: 300px;
  overflow: auto;
}
</style>

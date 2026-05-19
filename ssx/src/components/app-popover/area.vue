<template>
  <app-popover ref="popoverRef" :disabled="disabled">
    <template #label>
      <span v-bind="$attrs"
        >{{ label
        }}<el-icon v-if="!disabled" :style="{ top: '2px' }"
          ><CaretBottom class="icon" /></el-icon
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
import { cloneDeep } from "lodash";
import { area_default, getParentInfo, getFullAreaArray } from "@/utils/common";
import { flattenTree, labelMapToArray } from "@/utils/labels";
import { CaretBottom } from "@element-plus/icons-vue";
const emit = defineEmits(["update:modelValue", "change"]);
const props = defineProps({
  modelValue: {
    type: [String, Number],
    default: area_default().id
  },
  fullFormat: {
    type: Boolean,
    default: false
  },
  disabled: {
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

const label = ref(area_default().value);

const flattenTreeData = flattenTree(treeData.value);

const getLabelById = (id) => {
  let res = flattenTreeData;
  if (!res.length) {
    return;
  }
  if (!id) {
    label.value = res[0].value;
    return;
  }
  let target = res.find((item) => {
    return item.id === id;
  });
  if (target) {
    label.value = target.value;
  } else {
    label.value = area_default().value;
  }
};

const handleNodeClick = (item, node) => {
  label.value = item[treeProps.label];
  let parentInfo = getParentInfo(item);
  let data = cloneDeep(item);
  let fullFormatValue = getFullAreaArray([data]);
  let fullFormatValueLabels = labelMapToArray(
    fullFormatValue.length ? fullFormatValue[0] : {}
  );
  emit("update:modelValue", data.id);
  emit(
    "change",
    data,
    parentInfo,
    cloneDeep(node.parent.data),
    fullFormatValue,
    fullFormatValueLabels
  );
  popoverRef.value.close();
};

const expandedKeys = computed(() => {
  if (treeData.value && treeData.value.length == 1) {
    return [treeData.value[0].id];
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

<template>
  <el-tree-select
    v-bind="$attrs"
    v-model="value"
    :data="treeData"
    node-key="id"
    check-strictly
    accordion
    :props="treeProps"
    :default-expanded-keys="defaultExpandedKeys"
    @node-click="handleChange"
  />
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { useStore } from "vuex";

const emit = defineEmits(["update:modelValue", "change"]);
const store = useStore();

const props = defineProps({
  modelValue: {
    type: [String, Number],
    default: ""
  }
});

const treeProps = {
  label: "value",
  value: "id"
};

const value = ref(props.modelValue);
const defaultExpandedKeys = ref([100000]);

const joinTaxBureau = (data) => {
  let str = JSON.stringify(data);
  str = str.replace(/\"value\":\"(.*?)\"/g, (_match, p1) => {
    if (p1 === "全国") {
      return `"value":"${p1}总局"`;
    } else {
      return `"value":"${p1}局"`;
    }
  });
  return JSON.parse(str);
};

const treeData = computed(() => {
  const data = store.state.areaTree.data;
  return joinTaxBureau(data);
});

const handleChange = (_val, node) => {
  emit("update:modelValue", node.data.id);
  emit("change", {
    id: node.data.id,
    label: node.data.value
  });
};

watch(
  () => props.modelValue,
  (newVal) => {
    value.value = newVal;
  }
);
</script>

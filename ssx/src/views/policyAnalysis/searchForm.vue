<template>
  <div class="top-search">
    <app-hot-search
      placeholder="请输入关键词"
      :use-history="false"
      :use-icon="false"
      :use-save="false"
      :disabled="!useSearch"
      v-model="keyword"
      button-text="查询"
      @search="setParams"
      @update:modelValue="handleKeyWord"
    />
    <div class="search-warp">
      <div class="search-left">
        <app-sort-tag-group
          v-show="useSearch && useSort"
          :tags="tags"
          v-model="tagValue"
          @change="setParams"
        />
      </div>
      <div class="search-right">
        <app-time-popover
          class="search-right-item"
          v-model:startTime="startTime"
          v-model:endTime="endTime"
          @change="setParams"
        />
        <app-area-popover
          class="search-right-item"
          @change="handleAreaChange"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from "vue";
import { defaultTimeRange } from "@/hooks/useDate";
import { area_default, area_parent_default } from "@/utils/common";

const emit = defineEmits(["change", "change:keyword"]);

const props = defineProps({
  useSearch: {
    type: Boolean,
    default: true
  },
  tags: {
    type: Array,
    default: () => []
  },
  tag: {
    type: Object,
    default: () => ({
      key: "sql",
      type: "desc"
    })
  },
  useSort: {
    type: Boolean,
    default: true
  }
});

const params = ref({});
const keyword = ref("");
const tagValue = ref(props.tag);

const startTime = ref(defaultTimeRange().startTime);
const endTime = ref(defaultTimeRange().endTime);
const area = ref({
  id: area_default().id,
  name: area_default().value,
  code: area_default().code,
  parentCode: area_parent_default().code,
  parentName: area_parent_default().name
});

const handleChangeKeyword = (value) => {
  keyword.value = value;
  setParams();
};

const handleKeyWord = (value) => {
  emit("change:keyword", value);
};

const getLabels = () => {
  let labels = [];
  labels.push({
    code: area.value.code,
    id: area.value.id,
    value: area.value.name
  });
  return labels;
};

const setParams = (emitEvent) => {
  const baseParams = {
    startTime: startTime.value,
    endTime: endTime.value,
    parentCode: area.value.parentCode,
    parentName: area.value.parentName,
    labels: getLabels()
  };
  if (props.useSearch) {
    if (props.useSort) {
      params.value = Object.assign({}, baseParams, {
        subKey: keyword.value,
        orderKey: tagValue.value.key,
        orderType: tagValue.value.type
      });
    } else {
      params.value = Object.assign({}, baseParams, {
        subKey: keyword.value
      });
    }
  } else {
    params.value = baseParams;
  }
  if (emitEvent !== false) {
    emit("change", params.value);
  }
};

const handleAreaChange = (node, parentInfo) => {
  area.value = {
    id: node.id,
    name: node.value,
    code: node.code,
    parentCode: parentInfo.code,
    parentName: parentInfo.name
  };
  setParams();
};

const getParams = () => {
  return params.value;
};

onMounted(() => {
  setParams(false);
});

defineExpose({
  getParams,
  handleChangeKeyword
});
</script>

<style lang="scss" scoped>
.top-search {
  flex-shrink: 0;
  display: flex;
  justify-content: center;
  margin: 10px 0 20px 0;
  position: relative;
  .search-warp {
    height: 40px;
    width: calc(100% - 400px);
    position: absolute;
    top: 85px;
    right: 0;
    display: flex;
    align-items: center;
    z-index: 1;
    display: flex;
    .search-left {
      flex: 1;
    }
    .search-right {
      :deep(.search-right-item) {
        margin-right: 20px;
      }
    }
  }
}
</style>

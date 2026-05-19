<template>
  <div class="intel-events">
    <div class="intel-events-top">
      <div class="intel-events-top-left">
        <app-sort-tag-group :tags="tags" v-model="tagValue" />
      </div>
    </div>
    <div class="intel-events-list">
      <List
        useScrollbar
        v-if="requestParams.labels?.length"
        :params="requestParams"
        :theme="1"
        :text="text"
        ref="listRef"
        :use-shadow="false"
        style="height: 100%"
        @ready="handleReady"
        @unready="handleUnready"
      />
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import List from "@/views/emergencyAnalysis/list.vue";
const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  },
  text: {
    type: String,
    default: "暂无数据"
  }
});
const emit = defineEmits(["ready", "unready"]);
const listRef = ref();
const tags = [
  {
    key: "sql",
    title: "诉求量"
  },
  {
    key: "bhl",
    title: "环比"
  },
  {
    key: "jjl",
    title: "解决率"
  }
];

const tagValue = ref({
  key: "sql",
  type: "desc"
});

const normalLabels = ref([]);

const requestParams = computed(() => {
  const { areaLabel, startTime, endTime, specificDescription } = props.params;
  return {
    startTime,
    endTime,
    labels: [areaLabel].concat(normalLabels.value),
    orderKey: tagValue.value.key,
    orderType: tagValue.value.type,
    specificDescription: specificDescription
  };
});

const getSelectedData = () => {
  return listRef.value.getCheckedDatas();
};

const handleReady = () => {
  emit("ready");
};

const handleUnready = () => {
  emit("unready");
};

defineExpose({
  getSelectedData
});

watch(
  () => props.params,
  () => {
    normalLabels.value = props.params.labels;
  },
  {
    immediate: true,
    deep: true
  }
);
</script>

<style lang="scss" scoped>
.intel-events {
  height: 100%;
  padding: 0 20px 10px 20px;
  display: flex;
  flex-direction: column;
  &-top {
    padding: 20px 10px 10px 10px;
    display: flex;
    &-left {
      flex: 1;
    }
  }
  &-list {
    flex: 1;
    overflow: auto;
  }
}
</style>

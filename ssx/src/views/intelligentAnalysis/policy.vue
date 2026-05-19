<template>
  <div class="h-full">
    <div class="intel-questions">
      <div class="intel-questions-top">
        <div class="intel-questions-top-left">
          <app-sort-tag-group :tags="tags" v-model="tagValue" />
        </div>
      </div>
      <div class="intel-questions-list">
        <List
          ref="appPageListRef"
          useScrollbar
          :request-params="requestParams"
          :request-fn="searchAwj"
          :key-words="requestParams.subKey"
          :type="0"
          :text="text"
          @ready="handleReady"
          @unready="handleUnready"
          v-if="requestParams.labels && requestParams.labels.length"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, toRefs, watch } from "vue";
import List from "@/views/components/list.vue";
import { searchAwj } from "@/api/zcfx";
const emit = defineEmits(["ready", "unready"]);
const appPageListRef = ref();
const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  },
  labelTags: {
    type: Array,
    default: () => []
  },
  keyword: {
    type: String,
    default: ""
  },
  text: {
    type: String,
    default: "暂无数据"
  }
});

const tags = [
  {
    key: "sql",
    title: "诉求量"
  }
  // {
  //   key: "bhl",
  //   title: "环比"
  // },
  // {
  //   key: "jjl",
  //   title: "解决率"
  // }
];

const tagValue = ref({
  key: "sql",
  type: "desc"
});
const normalLabels = ref([]);
const { params } = toRefs(props);
const requestParams = computed(() => {
  const { areaLabel, startTime, endTime, specificDescription } = params.value;
  let requestParams = {
    startTime,
    endTime,
    subKey: "",
    specificDescription,
    labels: [areaLabel].concat(normalLabels.value),
    orderKey: tagValue.value.key,
    orderType: tagValue.value.type,
    useChannel: false
  };
  return requestParams;
});

const handleReady = () => {
  emit("ready");
};

const handleUnready = () => {
  emit("unready");
};

watch(
  () => params.value,
  () => {
    normalLabels.value = params.value.labels;
  },
  {
    immediate: true,
    deep: true
  }
);
</script>

<style lang="scss" scoped>
.intel-questions {
  height: 100%;
  padding: 0 20px 10px 20px;
  display: flex;
  flex-direction: column;
  &-top {
    padding: 20px 10px 10px 10px;
    display: flex;
    align-items: center;
    &-left {
      flex: 1;
    }
    &-right {
      flex-shrink: 0;
    }
  }
  &-list {
    flex: 1;
    overflow: auto;
    padding: 0 10px;
    :deep(.single) {
      padding-top: 10px;
    }
    :deep(.title) {
      cursor: text;
    }
  }
}
</style>

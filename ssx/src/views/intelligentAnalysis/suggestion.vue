<template>
  <div class="h-full">
    <div class="suggestion-panel" v-show="!isDetail">
      <div class="suggestion-panel-top">
        <div class="suggestion-panel-top-left">
          <app-sort-tag-group :tags="tags" v-model="tagValue" />
        </div>
      </div>
      <div class="suggestion-panel-list">
        <SuggestionListJh
          v-if="requestParams.labels?.length"
          :params="requestParams"
          ref="listRef"
          @detail="handleDetail"
          @ready="handleReady"
          @unready="handleUnready"
          :text="text"
        />
      </div>
    </div>
    <div class="suggestion-panel" v-show="isDetail">
      <div class="suggestion-panel-top">
        <div class="suggestion-panel-top-left">
          <app-sort-tag-group :tags="tags2" v-model="tagValue2" />
        </div>
        <div class="suggestion-panel-top-right">
          <div class="return-btn" @click="handleBack">
            <img src="@/assets/images/return.png" />
            返回
          </div>
        </div>
      </div>
      <div class="suggestion-panel-list">
        <SuggestionListWjh
          v-if="commonTitle"
          :params="requestParams2"
          :text="text"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch, toRefs, nextTick } from "vue";
import SuggestionListJh from "./suggestionlistJh.vue";
import SuggestionListWjh from "./suggestionlistWjh.vue";
const props = defineProps({
  defaultCheckedKeys: {
    type: Array,
    default: () => []
  },
  params: {
    type: Object,
    default: () => {}
  },
  text: {
    type: String,
    default: "暂无数据"
  }
});

const { params } = toRefs(props);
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

const tags2 = [
  {
    key: "gdkssj",
    title: "时间"
  }
];

const defaultTagValue2 = {
  key: "gdkssj",
  type: "desc"
};

const tagValue2 = ref(defaultTagValue2);

const isDetail = ref(false);

const normalLabels = ref([]);

const commonTitle = ref("");

const requestParams = computed(() => {
  const { areaLabel, startTime, endTime, specificDescription } = params.value;
  let requestParams = {
    startTime,
    endTime,
    labels: [areaLabel].concat(normalLabels.value),
    orderKey: tagValue.value.key,
    orderType: tagValue.value.type,
    useChannel: true,
    specificDescription
  };
  return requestParams;
});

const requestParams2 = computed(() => {
  const { areaLabel, startTime, endTime, specificDescription } = params.value;
  const newLabels = [areaLabel].concat(normalLabels.value).concat([
    {
      code: "common_title",
      value: commonTitle.value
    }
  ]);
  return {
    labels: newLabels,
    startTime,
    endTime,
    orderKey: tagValue2.value.key,
    orderType: tagValue2.value.type,
    useChannel: true,
    specificDescription
  };
});

const getSelectedData = () => {
  return listRef.value.getCheckedDatas();
};

const handleDetail = (item) => {
  commonTitle.value = item.commonTitle;
  nextTick(() => {
    isDetail.value = true;
  });
};

const handleBack = () => {
  isDetail.value = false;
  commonTitle.value = "";
  tagValue2.value = defaultTagValue2;
};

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

defineExpose({
  getSelectedData
});
</script>

<style lang="scss" scoped>
.suggestion-panel {
  height: 100%;
  padding: 0 20px 10px 20px;
  display: flex;
  flex-direction: column;
  &-top {
    padding: 20px 10px 10px 10px;
    display: flex;
    overflow: hidden;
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
    overflow: hidden;
  }
}

.return-btn {
  display: inline-block;
  padding: 8px 10px;
  background: #d8e6ff;
  border-radius: 4px;
  font-size: 16px;
  color: #3374eb;
  line-height: 1;
  cursor: pointer;
  transition: all 0.2s;
  img {
    width: 14px;
  }
  &:hover {
    opacity: 0.8;
  }
}
</style>

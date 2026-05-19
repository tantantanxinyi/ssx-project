<template>
  <div class="h-full">
    <div class="intel-questions" v-show="!isDetail">
      <div class="intel-questions-top">
        <div class="intel-questions-top-left">
          <app-sort-tag-group :tags="tags" v-model="tagValue" />
        </div>
        <!-- <div class="intel-questions-top-right">
          <div class="search-warpper">
            <el-input
              clearable
              v-model="searchKeyword"
              placeholder="请输入关键字"
              @keyup.enter="handleSearch"
            />
            <el-button
              :icon="Search"
              type="primary"
              @click="handleSearch"
            ></el-button>
          </div>
        </div> -->
      </div>
      <div class="intel-questions-list">
        <List
          v-if="requestParams.labels?.length"
          :keyword="keyword"
          :params="requestParams"
          :tags="labelTags"
          :show-channel="false"
          :theme="1"
          :text="text"
          ref="listRef"
          useScrollbar
          style="height: 100%"
          @detail="handleDetail"
          @ready="handleReady"
          @unready="handleUnready"
        />
      </div>
    </div>
    <div class="intel-questions" v-show="isDetail">
      <div class="intel-questions-top">
        <div class="intel-questions-top-left">
          <app-sort-tag-group :tags="tags2" v-model="tagValue2" />
        </div>
        <div class="intel-questions-top-right">
          <div class="return-btn" @click="handleBack">
            <img src="@/assets/images/return.png" />
            返回
          </div>
        </div>
      </div>
      <div class="intel-questions-list">
        <QuestionDetailList
          v-if="requestParams2.hotId"
          :params="requestParams2"
          :text="text"
        ></QuestionDetailList>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch, toRefs } from "vue";
import List from "@/views/entryQuery/list.vue";
import QuestionDetailList from "./questionDetailList.vue";
import { flattenTree, getProvinceByCode } from "@/utils/labels";
import { useStore } from "vuex";
// import { Search } from "@element-plus/icons-vue";
import { useLogin } from "@/utils";
import { useChannelChange } from "@/hooks/useChannelChange";
const emit = defineEmits(["ready", "unready"]);
const props = defineProps({
  defaultCheckedKeys: {
    type: Array,
    default: () => []
  },
  params: {
    type: Object,
    default: () => {}
  },
  labelTags: {
    type: Array,
    default: () => []
  },
  keyword: {
    type: [String, Array],
    default: () => []
  },
  text: {
    type: String,
    default: "暂无数据"
  }
});

const store = useStore();
const isDetail = ref(false);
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
const { defaultCheckedKeys, params, labelTags, keyword } = toRefs(props);

const areaTreeData = computed(() => {
  if (useLogin()) {
    return flattenTree(store.state.areaTree.allAreaData);
  } else {
    return flattenTree(store.state.areaTree.data);
  }
});
const listRef = ref();
const tags = [
  // {
  //   key: "score",
  //   title: "关联度"
  // },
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
const hotId = ref("");

const searchKeyword = ref("");
const useSearchKeyword = ref("");

// const handleLabelChange = (selected) => {
//   normalLabels.value = selected.map((item) => {
//     return {
//       code: item.code,
//       value: item.value
//     };
//   });
// };

const requestParams = computed(() => {
  const { areaLabel, startTime, endTime, key, specificDescription } =
    params.value;
  let requestParams = {
    startTime,
    endTime,
    key,
    specificDescription,
    labels: [areaLabel].concat(normalLabels.value),
    orderKey: tagValue.value.key,
    orderType: tagValue.value.type,
    useChannel: true
    // word: useSearchKeyword.value
  };
  let province = getProvinceByCode(areaLabel.id, areaTreeData.value);
  if (province) {
    requestParams.province = province;
  }
  return requestParams;
});

const requestParams2 = computed(() => {
  const { areaLabel, startTime, endTime, specificDescription } = params.value;
  let requestParams = {
    hotId: hotId.value,
    startTime,
    endTime,
    specificDescription,
    labels: [areaLabel].concat(normalLabels.value),
    orderKey: tagValue2.value.key,
    orderType: tagValue2.value.type,
    useChannel: true
  };
  return requestParams;
});

const getSelectedData = () => {
  return listRef.value.getCheckedDatas();
};

const handleDetail = (data) => {
  hotId.value = data.hotId;
  isDetail.value = true;
};

const handleBack = () => {
  isDetail.value = false;
  hotId.value = "";
  tagValue2.value = defaultTagValue2;
};

// const handleSearch = () => {
//   useSearchKeyword.value = searchKeyword.value;
// };

const handleReady = () => {
  emit("ready");
};

const handleUnready = () => {
  emit("unready");
};

useChannelChange(() => {
  listRef.value?.ref.refresh();
});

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

.search-warpper {
  display: flex;
  width: 250px;
  .el-input {
    flex: 1;
  }
  .el-button {
    margin-left: 4px;
  }
}
</style>

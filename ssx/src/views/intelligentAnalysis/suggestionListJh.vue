<template>
  <div class="suggestion-list">
    <app-page-list
      useScrollbar
      ref="appPageListRef"
      :request-fn="pageGroup"
      :request-params="params"
      @requested="handleRequested"
      :text="text"
    >
      <template v-slot="item">
        <div class="suggestion-list-item" @click="handleClick(item)">
          <div class="suggestion-list-item-checkbox">
            <el-checkbox
              :key="item.commonTitle"
              v-model="checkedMap[item.commonTitle]"
              @click.stop.prevent="handleClick(item)"
            />
          </div>
          <div class="suggestion-list-item-right">
            <div
              class="suggestion-list-item-title"
              @click.stop="handleDetail(item)"
            >
              {{ item.commonTitle }}
            </div>
            <div class="suggestion-list-item-content">
              <div class="suggestion-list-item-content-text">
                <app-ellipsis mutil :row="2" :title="item.content">
                  {{ item.content }}
                </app-ellipsis>
              </div>
              <div class="suggestion-list-item-footer">
                <data-overview :data="item" :default-props="defaultPropsBtn" />
                <span class="grey" :title="item.clusterText">{{
                  item.clusterText
                }}</span>
              </div>
            </div>
          </div>
        </div>
      </template>
    </app-page-list>
  </div>
</template>

<script setup>
import { ref, nextTick, watch } from "vue";
import { pageGroup } from "@/api/yjjy";

import dataOverview from "../opinionSuggestionNew/dataOverview.vue";
import { useChannelChange } from "@/hooks/useChannelChange";
const emit = defineEmits(["requested", "detail", "ready", "unready"]);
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

const isFirst = ref(true);
const checkedMap = ref({});
const checkedDataMap = ref({});
const defaultPropsBtn = { sql: "count", bhl: "ringValue", jjl: "solveRatio" };
const appPageListRef = ref();

const handleRequested = (data) => {
  emit("requested", data);
  emit("ready");
  if (data.pageNum === 1 && isFirst.value) {
    setAllChecked(data.data);
    isFirst.value = false;
  }
};

const setAllChecked = (data) => {
  nextTick(() => {
    checkedMap.value = {};
    checkedDataMap.value = {};
    data.forEach((item) => {
      checkedMap.value[item.commonTitle] = true;
      checkedDataMap.value[item.commonTitle] = item;
    });
  });
};

// const handlePageChange = () => {
//   checkedMap.value = {};
//   checkedDataMap.value = {};
// };

const handleClick = (item) => {
  const commonTitle = item.commonTitle;
  let isChecked = checkedMap.value[commonTitle];
  if (!isChecked) {
    checkedMap.value[commonTitle] = true;
    checkedDataMap.value[commonTitle] = item;
  } else {
    checkedMap.value[commonTitle] = false;
    delete checkedDataMap.value[commonTitle];
  }
};

const getCheckedDatas = () => {
  return Object.values(checkedDataMap.value);
};

const handleDetail = (item) => {
  emit("detail", item);
};

useChannelChange(() => {
  appPageListRef.value?.refresh();
});

watch(
  () => props.params,
  () => {
    checkedMap.value = {};
    checkedDataMap.value = {};
    isFirst.value = true;
    emit("unready");
  },
  {
    deep: true
  }
);

defineExpose({
  getCheckedDatas
});
</script>

<style lang="scss" scoped>
.suggestion-list {
  height: 100%;
  overflow: hidden;
}
.suggestion-list-item {
  display: flex;
  box-shadow: rgba(32, 29, 94, 0.1) 0px 3px 10px 0px;
  margin: 20px 10px;
  padding: 20px 20px 10px 20px;
  border-radius: 5px;
  cursor: pointer;
  &:last-child {
    margin-bottom: 10px;
  }
  &-checkbox {
    margin-top: -4px;
    width: 34px;
    height: 24px;
    padding-right: 10px;
    :deep(.el-checkbox),
    :deep(.el-checkbox__inner) {
      --el-checkbox-input-width: 24px;
      --el-checkbox-input-height: 24px;
    }
    :deep(.el-checkbox__inner::after) {
      width: 6px;
      height: 12px;
      top: 2px;
      left: 9px;
      transform: rotate(45deg) scaleY(1);
    }
    :deep(.el-checkbox__input.is-checked .el-checkbox__inner) {
      background-color: #3374eb;
      color: #fff;
      border: none;
      &::after {
        border-color: #fff;
        cursor: auto;
      }
    }
  }
  &-right {
    flex: 1;
    background-color: #fff;
  }
  &-title {
    font-size: 18px;
    color: #1b2337;
    font-weight: bold;
    padding-bottom: 10px;
  }
  &-content {
    font-size: 15px;
    line-height: 30px;
  }
  &-footer {
    display: flex;
    .grey {
      flex: 1;
      font-size: 15px;
      color: #808792;
      text-align: right;
      line-height: 50px;
      width: 100%;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }
  }
}
</style>

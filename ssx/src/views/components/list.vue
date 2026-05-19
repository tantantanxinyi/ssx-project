<template>
  <div class="list">
    <app-page-list v-bind="$attrs" ref="listRef" :text="text">
      <template v-slot="item">
        <div class="single flex justify-between gap-4">
          <div>
            <span
              class="file-status"
              :style="getStyle(item.fileStatus)"
              v-if="item.fileStatus"
              >【{{ item.fileStatus }}】</span
            >
            <a href="javascript:;" class="title" @click="handleClick(item)">
              <span v-if="useIndex"> {{ item.index + 1 }}.</span>
              <span v-html="highlighted(item.title, keyWords)"></span>
            </a>
            <SmallInfo
              :data="item.measure2List"
              v-if="item?.measure2List?.length && type === 0"
              title="政策举措"
              :realData="item.measure2List"
            />
            <SmallInfo
              :data="[item.fileList[0]]"
              v-if="item?.fileList?.length && type === 1"
              title="政策文件"
              :realData="item.fileList"
            />
            <div class="btns flex justify-between">
              <app-analysis-btns
                align="left"
                :data="item"
                key1="count"
                key2="ringValue"
                key3="solveRatio"
                :show-key2="false"
                :show-key3="false"
                :publishTime="item.publishTime"
              />
            </div>
          </div>
          <div class="details-btn" v-if="useDetailsBtn">
            <span class="details-button" @click="handleDetails(item)">
              查看详情
            </span>
          </div>
        </div>
      </template>
    </app-page-list>
  </div>
</template>

<script setup>
import SmallInfo from "./smallInfo.vue";
import { ref, nextTick } from "vue";
import { highlighted } from "@/utils";
import { useChannelChange } from "@/hooks/useChannelChange";
const emit = defineEmits(["click", "detail-click"]);
const props = defineProps({
  type: {
    type: Number,
    required: true
  },
  keyWords: {
    type: String,
    default: ""
  },
  useDetailsBtn: {
    type: Boolean,
    default: false
  },
  isClick: {
    type: Boolean,
    default: true
  },
  useIndex: {
    type: Boolean,
    default: true
  },
  text: {
    type: String,
    default: "暂无数据"
  }
});

const listRef = ref();

const handleClick = (item) => {
  if (!props.isClick) {
    return;
  }
  emit("click", item);
};

const getScrollContainer = () => {
  return listRef.value?.$el?.querySelector(".app-list-scroll");
};

const getScrollTop = () => {
  return getScrollContainer()?.scrollTop || 0;
};

const setScrollTop = (top) => {
  if (!top) return;
  const container = getScrollContainer();
  if (container) {
    nextTick(() => {
      container.scrollTop = top;
    });
  }
};

const getStyle = (status) => {
  if (!status) {
    return;
  }
  if (status === "全文有效" || status === "已修改") {
    return "color: #35569D;";
  } else if (status === "全文失效" || status === "全文废止") {
    return "color: #D43030;";
  }
};
const handleDetails = (item) => {
  emit("detail-click", item);
};

useChannelChange(() => {
  listRef.value?.refresh();
});

defineExpose({
  getScrollTop,
  setScrollTop
});
</script>

<style lang="scss" scoped>
.list {
  height: 100%;
  overflow: auto;
  .single {
    width: 100%;
    margin-bottom: 20px;
    &:last-child {
      margin-bottom: 0;
    }
    .title {
      font-size: 16px;
      color: #1b2337;
      font-weight: bold;
    }
    .detail {
      margin-top: 16px;
      display: flex;
      font-size: 14px;
      color: #808792;
      flex-wrap: wrap;
      &-item {
        margin-right: 80px;
      }
    }
    .btns {
      margin-top: 16px;
    }
  }
  .file-status {
    font-size: 14px;
    margin-right: 4px;
    font-weight: 600;
  }
}
.details-btn {
  flex: 0 0 180px;
  display: flex;
  align-items: center;
  justify-content: center;
  .details-button {
    display: inline-block;
    background: linear-gradient(270deg, #58beff, #8090ff);
    border-radius: 8px;
    color: white;
    font-size: 16px;
    padding: 10px 20px;
    cursor: pointer;
    transition: all 0.1s;
  }
}
</style>

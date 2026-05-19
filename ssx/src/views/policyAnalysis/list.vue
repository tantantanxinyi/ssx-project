<template>
  <div class="list">
    <app-page-list v-bind="$attrs">
      <template v-slot="item">
        <div class="single">
          <a href="javascript:;" class="title" @click="handleClick(item)">
            {{ item.index + 1 }}.
            <span v-html="highlighted(item.title, keyWords)"></span>
          </a>
          <SmallInfo
            :data="item.measure2List"
            v-if="item?.measure2List?.length && type === 0"
            title="政策举措"
          />
          <SmallInfo
            :data="[item.fileList[0]]"
            v-if="item?.fileList?.length && type === 1"
            title="政策文件"
          />

          <div class="btns">
            <app-analysis-btns
              align="left"
              :data="item"
              key1="count"
              key2="ringValue"
              key3="solveRatio"
            />
          </div>
        </div>
      </template>
    </app-page-list>
  </div>
</template>

<script setup>
import SmallInfo from "./smallInfo.vue";
import { highlighted } from "@/utils";
const emit = defineEmits(["click"]);
const props = defineProps({
  type: {
    type: Number,
    required: true
  },
  keyWords: {
    type: String,
    default: ""
  }
});

const handleClick = (item) => {
  emit("click", item);
};
</script>

<style lang="scss" scoped>
.list {
  height: 100%;
  overflow: auto;
  .single {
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
}
</style>

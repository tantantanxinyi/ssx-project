<template>
  <app-panel class="h-[350px]" :loading="loading">
    <div class="title">未诉先办总体情况分析</div>
    <div class="content overflow-y-auto use-scrollbar">
      <div>
        <p class="font-medium" v-if="lxList.length || questions.length">
          据预测，近期有企业办税人群或将产生相关业务咨询需求。
        </p>
        <div class="flex mt-4 flex-wrap">
          <div
            class="lx-list text-ellipsis"
            v-for="item in lxList"
            :key="item"
            :title="item"
          >
            {{ item }}
          </div>
        </div>
      </div>
      <div>
        <p class="font-medium" v-if="questions.length">
          企业预计主要涉及以下几类典型问题咨询:
        </p>
        <div>
          <div
            v-for="(item, index) in questions"
            :key="index"
            class="flex items-center mt-2"
          >
            <div class="question-number">
              {{ index + 1 }}
            </div>
            <p
              class="overflow-hidden text-ellipsis whitespace-nowrap"
              :title="item.title"
            >
              {{ item.title }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </app-panel>
</template>
<script setup>
import { computed } from "vue";
const props = defineProps({
  questions: {
    type: Array,
    default: () => []
  },
  loading: {
    type: Boolean,
    default: true
  },
  lxList: {
    type: Object,
    default: () => ({})
  }
});
</script>
<style lang="scss" scoped>
.title {
  font-weight: 700;
  font-size: 18px;
  line-height: 28px;
}
:deep(.app-panel-body) {
  height: 100%;
  padding: 24px;
}

.content {
  height: 250px;
  background-color: #f6f6fb;
  margin-top: 24px;
  border-radius: 20px;
  padding: 24px;
  .lx-list {
    background-color: #d8e6ff;
    padding: 8px 24px;
    margin: 0 16px 16px 0;
    border-radius: 20px;
    line-height: 26px;
    max-width: 32%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .question-number {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 1px solid black;
    border-radius: 50%;
    padding: 2px;
    min-width: 18px;
    aspect-ratio: 1;
    line-height: 1;
    font-size: 12px;
    margin-right: 8px;
  }
}
</style>

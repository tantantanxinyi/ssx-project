<template>
  <div class="event-wrap">
    <el-row>
      <el-col :span="24" class="event-title">事件信息概述</el-col>
    </el-row>
    <el-row v-for="(item, index) in event" :key="index" class="event-row">
      <el-col :span="5" class="event-row-name">{{ item.name }}:</el-col>
      <el-col :span="19">
        {{ item.value }}
        <span v-if="item.name === '持续时长'">天</span>
      </el-col>
    </el-row>
    <el-row class="event-row">
      <el-col :span="24" class="event-row-name">引发诉求问题：</el-col>
    </el-row>
    <div class="question">
      <el-row
        v-for="(item, index) in data.questionList"
        :key="index"
        class="question-row shadow"
      >
        <el-col :span="24" class="question-row-name">
          {{ index + 1 + ". " + item.title }}
        </el-col>
        <el-divider border-style="dashed" v-if="item.content" />
        <el-col :span="24" class="question-row-value" :title="item.content">
          <span class="event-row-name" v-if="item.content">【应对建议】</span>
          <span class="whitespace-pre-line">{{ item.content }}</span>
        </el-col>
      </el-row>
    </div>
  </div>
</template>
<script setup>
import { ref, toRefs } from "vue";
const props = defineProps({
  data: {
    type: Object,
    default: () => {}
  }
});

const { data } = toRefs(props);
const event = ref([
  {
    name: "事件名称",
    value: data.value.title
  },
  {
    name: "事件描述",
    value: data.value.subTitle
  },
  {
    name: "开始时间",
    value: data.value.startDate
  },
  {
    name: "持续时长",
    value: data.value.durationDay
  },
  {
    name: "影响范围",
    value: data.value.effectScope
  }
]);
</script>
<style lang="scss" scoped>
.event-wrap {
  height: 100%;
  font-size: 15px;
  display: flex;
  flex-direction: column;
  .event-title {
    color: #1b2337;
    line-height: 24px;
    font-size: 18px;
  }
  .event-row {
    margin-top: 10px;
    &-name {
      color: #606266;
    }
  }
  .question {
    flex: 1;
    overflow: auto;
    padding-bottom: 10px;
    margin: 0 -3px;
    &-row {
      background-color: white;
      border-radius: 4px;
      margin-top: 10px;
      padding: 10px;
      line-height: 24px;
      margin-left: 3px;
      margin-right: 3px;
      &-name {
        color: #3374eb;
      }
      &-value {
        overflow: hidden;
        // display: -webkit-box;
        // line-clamp: 2;
        // -webkit-line-clamp: 2;
        // -webkit-box-orient: vertical;
        // text-overflow: ellipsis;
        font-size: 15px;
      }
    }
  }
  :deep(.el-divider--horizontal) {
    margin: 12px 0;
  }
}
</style>

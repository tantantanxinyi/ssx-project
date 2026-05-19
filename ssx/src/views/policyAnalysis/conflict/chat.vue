<template>
  <app-dialog
    v-bind="$attrs"
    :z-index="99999999"
    title="诉求详情"
    :use-padding="false"
    border-radius="4px"
    width="1000px"
    append-to-body
  >
    <div class="chat-list-scroll">
      <div v-if="summary" class="question">
        <span class="question-label">智能小结</span>
        <span>{{ summary }}</span>
      </div>
      <div v-if="labels && labels.length" class="label">
        <span>相关标签：</span>
        <label
          v-for="(label, index) in labels"
          :key="index"
          class="flex items-center justify-center"
        >
          <i
            class="icon_1701"
            v-if="label.trim() === '12366热线' || label.trim() === '12366'"
          ></i>
          <i class="icon_1702" v-if="label.trim() === '征纳互动'"></i>
          {{ label }}
        </label>
      </div>
      <div v-if="timeRange.startTime && timeRange.endTime" class="mt-[10px]">
        <span>诉求起止时间：</span>
        <span>{{ timeRange.startTime }}</span>
        <span class="mx-[4px]">至</span>
        <span>{{ timeRange.endTime }}</span>
      </div>
      <app-chat :chatList="chatList" style="margin-top: 20px" />
    </div>
  </app-dialog>
</template>

<script setup>
const props = defineProps({
  chatList: {
    type: Array,
    default: () => []
  },
  summary: {
    type: String,
    default: ""
  },
  labels: {
    type: Array,
    default: () => []
  },
  timeRange: {
    type: Object,
    default: () => ({
      startTime: "",
      endTime: ""
    })
  }
});
</script>

<style lang="scss" scoped>
.chat-list-scroll {
  height: 600px;
  overflow: auto;
  padding: 20px;
  background-color: #f4f5fe;
  .question {
    line-height: 32px;
    display: flex;
    margin-bottom: 10px;
    &-label {
      height: 32px;
      flex-shrink: 0;
      padding: 6px 8px;
      line-height: 20px;
      background: linear-gradient(135deg, #4e8cff, #947dff);
      border-radius: 12px;
      color: #fff;
      margin-right: 15px;
    }
  }
  .label {
    line-height: 30px;
    margin-top: 10px;
    display: flex;
    flex-wrap: wrap;
    label {
      height: 30px;
      line-height: 20px;
      flex-shrink: 0;
      padding: 4px 8px;
      color: #3374eb;
      border: 1px solid #3374eb;
      border-radius: 15px;
      text-align: center;
      margin-right: 12px;
      margin-bottom: 6px;
    }
  }
}
</style>

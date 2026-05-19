<template>
  <div class="prejudge-item bg-[#F4F8FF] p-4 pr-6 rounded-[16px] my-[24px]">
    <div class="font-bold mb-2">诉求{{ index + 1 }}</div>
    <div class="flex flex-col">
      <div class="question pl-[40px] flex mb-[10px] h-[48px] items-center">
        <img
          src="@/assets/images/user.png"
          alt=""
          class="w-[36px] h-[36px] flex-shrink-0 mr-[20px]"
        />
        <div class="flex-1 flex items-center prejude-question-input">
          <el-input
            size="large"
            class="flex-1"
            v-model="question"
            clearable
            :disabled="!isEdit"
            placeholder="请填写"
            @keydown.enter="handleEdit"
          />
          <div
            class="w-[28px] h-[28px] bg-[#D8E6FF] rounded-full flex justify-center items-center ml-4 flex-shrink-0 cursor-pointer btn"
            :class="{
              disabled: props.loading || props.isLoading
            }"
            @click="handleEdit"
          >
            <img
              src="@/assets/images/edit2.png"
              class="w-[14px] h-[14px]"
              v-show="!isEdit"
              title="编辑"
            />
            <el-icon v-show="isEdit" title="确认"
              ><Select class="text-primary"
            /></el-icon>
          </div>
          <img
            src="@/assets/images/close2.png"
            class="w-[28px] h-[28px] flex-shrink-0 ml-4 cursor-pointer btn"
            :class="{
              disabled: props.loading || props.isLoading
            }"
            @click="handleDelete"
          />
        </div>
      </div>
      <div class="answer pl-[40px] flex pr-[88px]">
        <img
          src="@/assets/images/taxer.png"
          alt=""
          class="w-[36px] h-[36px] flex-shrink-0 mr-[20px]"
        />
        <div class="flex-1">
          <app-loading v-if="loading && !error" />
          <div
            v-else-if="!loading && error"
            class="w-full h-[100px] text-[#f00] p-4 bg-[#ffffff] rounded-lg"
          >
            {{ answer }}
          </div>
          <el-input
            type="textarea"
            v-model="answer"
            :rows="4"
            resize="none"
            :disabled="!question"
            placeholder="请填写"
            @change="handleAnswerChange"
            v-else
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from "vue";
import { Select } from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";
const props = defineProps({
  index: {
    type: Number,
    default: 0
  },
  id: {
    type: String,
    default: ""
  },
  error: {
    type: Boolean,
    default: false
  },
  loading: {
    type: Boolean,
    default: true
  },
  isLoading: {
    type: Boolean,
    default: true
  },
  question: {
    type: String,
    default: ""
  },
  answer: {
    type: String,
    default: ""
  }
});
const emit = defineEmits(["delete", "update", "update-answer"]);
const question = ref(props.question);
const answer = ref(props.answer);
const oldQuestion = ref(props.question);
const isEdit = ref(false);

const handleEdit = () => {
  if (props.loading || props.isLoading) {
    return;
  }

  if (isEdit.value && !question.value?.trim()) {
    ElMessage.error("问题不能为空");
    return;
  }

  // if (isEdit.value && !answer.value?.trim()) {
  //   ElMessage.error("回答不能为空");
  //   return;
  // }

  isEdit.value = !isEdit.value;
  if (!isEdit.value && oldQuestion.value !== question.value) {
    emit("update", props.id, question.value);
  }
};

const handleAnswerChange = () => {
  emit("update-answer", props.id, answer.value);
};

const handleDelete = () => {
  if (props.loading || props.isLoading) {
    return;
  }
  emit("delete", props.id);
};

watch(
  () => [props.question, props.answer],
  () => {
    question.value = props.question;
    answer.value = props.answer;
    oldQuestion.value = props.question;
  }
);
</script>

<style lang="scss" scoped>
.prejudge-item {
  :deep(.el-input),
  :deep(.el-textarea) {
    --el-disabled-bg-color: #fff;
    --el-border-radius-base: 10px;
    --el-input-border-color: #b7d1ff;
    --el-input-hover-border-color: #b7d1ff;
  }
  :deep(.el-input) {
    font-size: 16px;
    .el-input__inner {
      font-weight: bold;
    }
    --el-input-text-color: #000;
    --el-disabled-text-color: #333;
  }
  .btn.disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }
  .btn:not(.disabled):hover {
    opacity: 0.9;
  }
}
</style>

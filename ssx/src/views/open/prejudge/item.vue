<template>
  <div class="prejudge-item">
    <div class="prejudge-item-question">
      <div class="flex">
        <img src="@/assets/images/user.png" class="flex-shrink-0" />
        <div class="flex-1 flex items-center">
          <app-marked :content="question" />
        </div>
      </div>
    </div>
    <div class="prejudge-item-answer">
      <div class="flex">
        <img src="@/assets/images/taxer.png" class="flex-shrink-0" />
        <div
          v-if="type === 'default'"
          class="flex-1 flex justify-center flex-col answer"
        >
          <app-marked :content="answer" />
        </div>
        <!-- <div
          v-else-if="type === 'video'"
          v-html="answer"
          class="flex-1 flex justify-center flex-col answer"
        ></div> -->
        <div
          v-else-if="type === 'tcs'"
          class="flex-1 flex justify-center flex-col answer"
        >
          <div v-if="tcsLoading">思考中......</div>
          <div v-else>
            <div v-if="tcsType === 'video'" v-html="tcsData"></div>
            <div v-else>
              <app-marked :content="tcsData" />
            </div>
          </div>
        </div>
        <div v-else class="flex-1 flex justify-center flex-col answer">
          <div v-if="dsData.loading">思考中......</div>
          <div v-else-if="dsData.error">{{ dsData.errorMessage }}</div>
          <app-marked v-else :content="dsData.content" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from "vue";
import { useAi } from "@/hooks/useAi";
import { tcsrInteractionApi } from "@/api/zcfx";
const props = defineProps({
  question: {
    type: String,
    required: true
  },
  answer: {
    type: String,
    default: ""
  },
  type: {
    type: String,
    default: "default",
    validator: (val) => {
      return ["default", "ws", "tcs"].includes(val);
    }
  }
});

const dsData = ref({
  content: [],
  loading: true,
  error: false,
  errorMessage: "",
  finished: false
});
const tcsLoading = ref(false);
const tcsData = ref("");
const tcsType = ref("");

onMounted(() => {
  if (props.type === "ws") {
    dsData.value = useAi(props.question, 4);
  } else if (props.type === "tcs") {
    tcsLoading.value = true;
    useAi(props.question, 4, (content) => {
      content = content.join("");
      const videoes = content.match(/<video.*?<\/video>/);
      if (videoes && videoes.length) {
        tcsType.value = "video";
        tcsData.value = videoes[0];
      } else {
        tcsType.value = "default";
        tcsData.value = content;
      }
      tcsLoading.value = false;
    });
  }
});
</script>

<style lang="scss" scoped>
.prejudge-item {
  padding: 0.5rem 1rem;
  &-question {
    font-size: 0.875rem;
    line-height: 1.5;
    margin-bottom: 0.5rem;
    font-weight: bold;
    div > img {
      width: 2rem;
      height: 2rem;
      margin-right: 0.5rem;
    }
  }
  &-answer {
    font-size: 0.8125rem;
    line-height: 1.5;
    color: #474e5f;
    div > img {
      width: 2rem;
      height: 2rem;
      margin-right: 0.5rem;
    }
    .answer {
      overflow: hidden;
      :deep(video) {
        width: 100%;
        display: block;
        margin: 8px 0;
      }
      :deep(.app-marked) {
        width: 100% !important;
      }
      :deep(img) {
        max-width: 100% !important;
        display: block;
      }
    }
  }
}
.is-pc {
  .prejudge-item-question {
    font-size: 1.125rem;
  }
  .prejudge-item-answer {
    font-size: 1.125rem;
  }
}
</style>

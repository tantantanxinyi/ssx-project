<template>
  <app-mobile-container :use-back="false">
    <div class="prejudge flex h-full flex-col" v-if="id">
      <div class="prejudge-top flex-1 flex flex-col mb-[0.5rem]">
        <div class="prejudge-top-title flex-shrink-0">
          为您推荐可能想咨询的问题，供您参考
        </div>
        <PrejudgeScroll :data="data" />
      </div>
      <div
        class="prejudge-quick-question flex-shrink-0 mb-[0.5rem]"
        v-if="top5Data.length"
      >
        <QuickQuestion :data="top5Data" @click="handleClick" />
      </div>
    </div>
    <app-empty v-else />
    <template #footer v-if="id">
      <div class="prejudge-footer rounded-full bg-white flex overflow-hidden">
        <form class="w-full" @submit.prevent="handleSubmit">
          <input
            type="text"
            placeholder="想了解更多，请输入您想咨询的问题"
            class="prejudge-input"
            enterkeyhint="send"
            v-model="question"
          />
        </form>
        <div
          class="prejudge-footer-buttons flex-1 flex-shrink-0 flex items-center justify-center flex-row"
        >
          <img
            src="@/assets/images/sound.png"
            v-if="useSound"
            class="sound-btn"
          />
          <img
            src="@/assets/images/send.png"
            class="send-btn"
            @click="handleSubmit"
          />
        </div>
      </div>
    </template>
  </app-mobile-container>
</template>

<script setup>
defineOptions({
  name: "OpenWsxbHistoryPrejudge"
});
import { onMounted, ref } from "vue";
import PrejudgeScroll from "./scroll.vue";
import QuickQuestion from "./quickQuestion.vue";
import { getAppealPredictionApi } from "@/api/wsxb";
import { useRoute } from "vue-router";
import { tcsrInteractionApi } from "@/api/zcfx";
import { tcsrKnowledgeTop5Api } from "@/api/wsxb";
const route = useRoute();
const id = route.query.id;
const useSound = ref(false);
const data = ref([]);
const top5Data = ref([]);
const question = ref("");

const handleSubmit = () => {
  if (question.value) {
    //ws 问答
    data.value.push({
      title: question.value,
      type: "ws"
    });
    question.value = "";
  }
};

const handleClick = (item) => {
  //视频问答
  // tcsrInteractionApi(item.knowledgeName).then((res) => {
  //   const { content } = res.data;
  //   const videoes = content.match(/<video.*?<\/video>/);
  //   if (videoes && videoes.length) {
  //     data.value.push({
  //       title: item.knowledgeName,
  //       content: videoes[0],
  //       type: "video"
  //     });
  //   } else {
  //     data.value.push({
  //       title: item.knowledgeName,
  //       content: content,
  //       type: "default"
  //     });
  //   }
  // });
  data.value.push({
    title: item.knowledgeName,
    type: "tcs"
  });
};

onMounted(async () => {
  //默认问答  文本
  const res = await getAppealPredictionApi(id);
  data.value = res.data.map((item) => {
    return {
      ...item,
      type: "default"
    };
  });
  tcsrKnowledgeTop5Api().then((res) => {
    top5Data.value = res.data;
  });
});
</script>

<style lang="scss" scoped>
.prejudge {
  &-top {
    background-color: rgba(255, 255, 255, 0.7);
    border-radius: 24px;
    overflow: hidden;
    &-title {
      height: 4rem;
      background: url("@/assets/images/push-title.png") top left no-repeat;
      background-size: 100% 100%;
      color: #fff;
      padding: 0.75rem;
      display: flex;
      align-items: center;
      font-size: 1rem;
      padding-right: 2rem;
    }
  }

  &-footer {
    height: 3.5rem;
    border: 1px solid transparent;
    &-buttons {
      img.sound-btn {
        width: 2.18rem;
        margin-right: 0.5rem;
      }
      img.send-btn {
        width: 2.18rem;
        margin-right: 0.8rem;
      }
    }
    &:focus-within {
      border: 1px solid var(--el-color-primary);
    }
  }
}
.prejudge-input {
  width: 100%;
  height: 100%;
  border: none;
  outline: none;
  padding-left: 1rem;
  padding-right: 1rem;
  font-size: 0.875rem;
  background-color: transparent;
}
.is-pc {
  .prejudge-top-title {
    height: 6rem;
    font-size: 1.75rem;
  }
  .prejudge-footer {
    height: 5rem;
  }
  .prejudge-input {
    font-size: 1.25rem;
  }
}
</style>

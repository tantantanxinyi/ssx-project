<template>
  <div class="w-full h-full px-[25px] py-[20px] qa">
    <div class="flex h[55px] overflow-hidden relative z-20">
      <div class="top-left flex flex-shrink-0">
        <a href="javascript:;" class="logo" @click="handleToHome">
          <img
            src="@/assets/images/logo-small.png"
            alt="logo"
            class="h-[55px] block"
          />
        </a>
      </div>
    </div>
    <div class="qa-core flex flex-col w-[1130px] mx-auto">
      <div class="flex justify-center items-center mb-[50px] mt-[-25px]">
        <img
          src="@/assets/images/qa/logo.png"
          alt="logo"
          class="h-[40px] mr-[20px]"
        />
        <span class="text-[30px] font-bold">
          Hi，我是你的专属AI伙伴，帮你答疑解惑
        </span>
      </div>
      <div class="flex flex-1 overflow-hidden relative">
        <div class="flex-1 h-full flex flex-col">
          <div class="flex-1 overflow-auto" ref="scrollRef">
            <app-chat
              :chatList="qaList"
              :position-type="1"
              chat-max-width="100%"
              gap="30px"
            >
              <template #a="{ content, type }">
                <div class="chat-a relative chat-content">
                  <app-marked
                    v-if="type === 'marked'"
                    :content="content.content"
                    :loading="content.loading"
                    :error="content.error"
                    :error-message="content.errorMessage"
                    :reasoning-content="content.reasoningContent"
                    :scroll-root="scrollRef"
                    keep-thinking
                  />
                  <div v-html="content" v-else></div>
                  <div
                    class="chat-desc absolute top-0 right-0 bg-[#EAF2FE] px-[10px] h-[20px] leading-[20px] flex items-center"
                  >
                    <img src="@/assets/images/qa/ai.png" /><span
                      class="text-[11px] text-[#CADAFE] ml-[2px]"
                      >内容由AI生成</span
                    >
                  </div>
                  <!-- <div class="chat-tips">内容来源金融大模型，仅供参考！</div> -->
                </div>
              </template>
              <template #q="{ content }">
                <div v-html="content" class="chat-q chat-content"></div>
              </template>
            </app-chat>
          </div>
          <div
            class="qa-footer rounded-full flex flex-col overflow-hidden flex-shrink-0 mt-[10px]"
          >
            <div class="h-[32px] flex items-center justify-end pr-[40px]">
              <span class="text-[14px] mr-[10px]">思考模式：</span>
              <el-radio-group
                v-model="thinkingType"
                :disabled="!lastData.content.finished"
              >
                <el-radio value="fast" label="fast">快思考</el-radio>
                <el-radio value="slow" label="slow">慢思考</el-radio>
              </el-radio-group>
            </div>
            <div class="w-full bg-white qa-form flex">
              <textarea
                ref="inputRef"
                type="text"
                placeholder="输入你的问题或需求"
                class="qa-input w-full resize-none"
                v-model="question"
                @keydown.enter="handleSearchByEnter"
              />
              <div
                class="qa-footer-buttons flex-1 flex-shrink-0 flex items-center justify-center flex-row"
              >
                <img
                  v-if="!lastData.content.finished"
                  src="@/assets/images/qa/stop.png"
                  class="send-btn"
                  @click="handleStop"
                />
                <img
                  v-else
                  src="@/assets/images/send.png"
                  class="send-btn"
                  @click="handleSubmit"
                />
              </div>
            </div>
          </div>
        </div>
        <!-- <div
          class="absolute right-0 top-0 h-full w-[23%] z-10 flex items-center justify-center"
        >
          <img src="@/assets/images/qa/person.png" class="w-[260px]" />
        </div> -->
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, onBeforeUnmount, ref, computed } from "vue";
import { useRouter, useRoute } from "vue-router";
import { useAi } from "@/hooks/useAi";
import { stopOutPut, RoleMap } from "@/hooks/useWebsocket";
import { guid } from "@/utils/guid";
const route = useRoute();
const router = useRouter();
const question = ref(route.query.keyword || "");
const thinkingType = ref(route.query.thinkingType || "fast");
const scrollRef = ref();
const inputRef = ref();
const qaList = ref([
  {
    title: "a",
    content: "你好，请问有什么可以帮您？"
  }
]);

const type = computed(() => {
  return thinkingType.value === "fast" ? 7 : 6;
});

const lastData = computed(() => {
  return qaList.value.at(-1);
});

const handleToHome = () => {
  router.push({
    name: "Home"
  });
};

const handleSearchByEnter = (e) => {
  if (e.keyCode === 13) {
    e.preventDefault();
    handleSubmit();
  }
  //shift + enter 有点问题 后续再说
  // if (e.shiftKey && e.keyCode === 13) {
  //   question.value += "\r\n";
  //   setTimeout(() => {
  //     const scrollHeight = inputRef.value.scrollHeight;
  //     inputRef.value.style.scrollTop = scrollHeight + "px";
  //   }, 300);
  // }
};

//将页面的qaList转换为保留上下文的chatList格式
const chatList = computed(() => {
  return qaList.value.slice(1).map((item) => ({
    content: item.title === "q" ? item.content : item.content.content.join(""),
    role: item.title === "q" ? RoleMap.User : RoleMap.Assistant,
    sid: item.sid || guid.newGUID()
  }));
});

const sendQuestion = (q) => {
  if (q) {
    qaList.value.push({
      title: "q",
      content: q
    });
    const dsData = ref({
      content: "",
      loading: false,
      error: false,
      errorMessage: "",
      reasoningContent: ""
    });
    dsData.value = useAi(chatList.value, type.value, null, null, true);
    qaList.value.push({
      title: "a",
      type: "marked",
      content: dsData
    });
  }
};

const handleSubmit = () => {
  if (question.value) {
    sendQuestion(question.value);
    question.value = "";
  }
};

const handleStop = () => {
  lastData.value.content?.stop();
};

onMounted(() => {
  handleSubmit();
});

onBeforeUnmount(() => {
  stopOutPut();
});
</script>

<style lang="scss">
.qa {
  background: url("@/assets/images/qa/bg.png") no-repeat center center;
  background-size: 100% 100%;
}

.qa-core {
  height: calc(100% - 55px);
}

.chat-a,
.chat-q {
  width: 100%;
  background-color: #fff;
  overflow: hidden;
}

.chat-a {
  margin-left: 16px;
  border-radius: 0px 8px 8px 8px;
  padding: 20px;
}

.chat-desc {
  border-radius: 0 0 0 4px;
}

.chat-tips {
  color: #4e5969;
  font-size: 12px;
  background-color: #f2f3f5;
  border-radius: 4px;
  padding: 4px;
  height: 24px;
  line-height: 16px;
  width: fit-content;
}

.chat-q {
  margin-right: 16px;
  border-radius: 8px 0px 8px 8px;
  padding: 20px;
  width: fit-content;
}

.qa {
  &-footer {
    padding: 0 60px;
    height: 114px;
    border: 1px solid transparent;
    &-buttons {
      img.send-btn {
        width: 40px;
        margin-right: 24px;
        cursor: pointer;
        &:hover {
          opacity: 0.8;
        }
      }
    }
    .el-radio {
      margin-right: 8px;
    }
  }
  &-form {
    margin-top: 10px;
    height: 70px;
    border-radius: 35px;
    border: 1px solid transparent;
    &:focus-within {
      border: 1px solid var(--el-color-primary);
    }
  }
  &-input {
    width: 100%;
    height: 100%;
    line-height: 66px;
    font-family: "Microsoft YaHei", "宋体", "Arial", "Helvetica", "sans-serif";
    border: none;
    outline: none;
    padding-left: 24px;
    padding-right: 24px;
    font-size: 14px;
    background-color: transparent;
    &::-webkit-input-placeholder {
      color: #86909c;
    }
  }
}
</style>

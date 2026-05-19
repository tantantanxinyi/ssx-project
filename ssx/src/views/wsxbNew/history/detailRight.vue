<template>
  <app-right-panel ai-background>
    <div class="intel-right">
      <app-tabs v-model="active">
        <app-tab-pane label="分析小结" :name="0">
          <div class="h-full result flex flex-col">
            <div class="flex-1 overflow-auto" ref="contentRef">
              <div class="text-[15px] font-bold pt-2 mb-2">一、诉求分析</div>
              <div ref="reasoningRef1">
                <app-marked
                  :error="dsData1.error"
                  :content="dsData1.content"
                  :reasoningContent="dsData1.reasoningContent"
                  :loading="dsData1.loading"
                  :error-message="dsData1.errorMessage"
                  :scroll-root="contentRef"
                  :keep-thinking="false"
                />
              </div>
              <div v-if="dsData1.finished" class="min-h-[200px]">
                <div class="text-[15px] font-bold pt-8 mb-2">二、诉求预测</div>
                <div ref="reasoningRef2">
                  <app-marked
                    :error="dsData3.error"
                    :content="dsData3.content"
                    :reasoning-content="dsData3.reasoningContent"
                    :loading="dsData3.loading"
                    :error-message="dsData3.errorMessage"
                    :scroll-root="contentRef"
                    keep-thinking
                    v-if="!dsData3.finished"
                  />
                  <app-marked
                    v-if="dsData3.finished && !dsData2.finished"
                    :error="dsData2.error"
                    :content="dsData2.content"
                    :reasoning-content="dsData2.reasoningContent"
                    :loading="dsData2.loading"
                    :error-message="dsData2.errorMessage"
                    :scroll-root="contentRef"
                    keep-thinking
                  />
                </div>
                <div
                  v-html="lastContent"
                  class="text-[14px] leading-[24px] content-text"
                ></div>
              </div>
            </div>
            <div class="flex gap-4 items-center justify-center mt-4 px-4">
              <el-button
                type="primary"
                size="large"
                @click="handleClick"
                v-if="lastContent.length"
                >诉求预判</el-button
              >
              <el-dropdown
                placement="bottom"
                trigger="click"
                @command="handleCommand"
                v-if="lastContent.length"
              >
                <el-button type="primary" size="large">导出文档</el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item
                      v-for="item in exportTypeList"
                      :key="item.value"
                      :command="item.value"
                      >{{ item.label }}</el-dropdown-item
                    >
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
              <el-button type="primary" size="large" @click="handleRetry">{{
                isSomeSending ? "中止" : "重试"
              }}</el-button>
            </div>
          </div>
        </app-tab-pane>
        <app-tab-pane label="AI助手" :name="1">
          <app-ai />
        </app-tab-pane>
      </app-tabs>
    </div>
    <!-- <div class="app-report -z-[99999999]" ref="contentRef1">
      <div class="app-report-core">
        <div class="app-report-items">
          <h2 class="text-[15px] font-bold pt-2 mb-2">一、诉求分析</h2>
          <div ref="reasoningRef1">
            <app-marked
              :error="dsData1.error"
              :content="dsData1.content"
              :reasoningContent="dsData1.reasoningContent"
              :loading="dsData1.loading"
              :error-message="dsData1.errorMessage"
              :scroll-root="contentRef1"
              :keep-thinking="false"
            />
          </div>
          <div v-if="dsData1.finished" class="min-h-[200px]">
            <h2 class="text-[15px] font-bold pt-8 mb-2">二、诉求预测</h2>
            <div ref="reasoningRef2">
              <app-marked
                :error="dsData3.error"
                :content="dsData3.content"
                :reasoning-content="dsData3.reasoningContent"
                :loading="dsData3.loading"
                :error-message="dsData3.errorMessage"
                :scroll-root="contentRef1"
                keep-thinking
                v-if="!dsData3.finished"
              />
              <app-marked
                v-if="dsData3.finished && !dsData2.finished"
                :error="dsData2.error"
                :content="dsData2.content"
                :reasoning-content="dsData2.reasoningContent"
                :loading="dsData2.loading"
                :error-message="dsData2.errorMessage"
                :scroll-root="contentRef1"
                keep-thinking
              />
            </div>
            <div
              v-html="lastContent"
              class="text-[14px] leading-[24px] content-text"
            ></div>
          </div>
        </div>
      </div>
    </div> -->
  </app-right-panel>
</template>

<script setup>
import { watch, ref, toRefs, nextTick, computed } from "vue";
import { useAi } from "@/hooks/useAi";
import { useRouter } from "vue-router";
import { aesEncrypt } from "@/utils/safety";
import { hotPredictDemandPersonApi } from "@/api/wsxb";
import { convertKey } from "@/utils";
import { ElLoading } from "element-plus";
import { exportHtml } from "@/utils";
const router = useRouter();
const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  },
  template1: {
    type: String,
    default: ""
  },
  template2: {
    type: String,
    default: ""
  },
  template3: {
    type: String,
    default: ""
  },
  ready: {
    type: Boolean,
    default: false
  },
  hotAreaData: {
    type: Array,
    default: () => []
  }
});

const { params, template1, template2, template3, ready, hotAreaData } =
  toRefs(props);
//const region = getAreaByLabel(params.value.labels);
const active = ref(0);
const contentRef = ref();
const contentRef1 = ref();
const dsData1 = ref({
  content: [],
  reasoningContent: [],
  loading: true,
  error: false,
  errorMessage: "",
  finished: false,
  sending: false
});
const dsData2 = ref({
  content: [],
  reasoningContent: [],
  loading: true,
  error: false,
  errorMessage: "",
  finished: false,
  sending: false
});
const dsData3 = ref({
  content: [],
  reasoningContent: [],
  loading: true,
  error: false,
  errorMessage: "",
  finished: false,
  sending: false
});
const reasoningRef1 = ref();
const questions = ref([]);
const date = ref("");
const lastContent = ref("");
const predictDemand = ref({});

const exportTypeList = ref([
  {
    label: "导出为PDF",
    value: 0
  },
  {
    label: "导出为WORD",
    value: 1
  }
]);

const handleCommand = (index) => {
  exportReport(index === 0 ? "pdf" : "word");
};

const getReportHtml = () => {
  const $appMarked1 = reasoningRef1.value.querySelector(".app-marked");
  const $clone1 = $appMarked1.cloneNode(true);
  document.body.appendChild($clone1);
  const $marked1 = $clone1.querySelector(".marked");
  const innerHtml1 = $marked1.innerHTML;
  document.body.removeChild($clone1);
  return `<div class='app-marked'><h1>分析小结报告</h1><h2>一、诉求分析</h2>${innerHtml1}<h2>二、诉求预测</h2>${lastContent.value}</div>`;
};

const exportReport = (type) => {
  if (!reasoningRef1.value) {
    return;
  }
  let loadingInstance = ElLoading.service({
    fullscreen: true
  });
  const html = getReportHtml();
  exportHtml(html, "分析小结报告", type).then(() => {
    loadingInstance.close();
  });
};

const handleClick = async () => {
  router.push({
    path: "/wsxb/history/prejudge",
    query: {
      params: aesEncrypt(JSON.stringify(params.value)),
      questions: aesEncrypt(JSON.stringify(questions.value)),
      predictDemand: aesEncrypt(JSON.stringify(predictDemand.value))
    }
  });
};

const initData = async () => {
  lastContent.value = "";
  dsData1.value = useAi(
    template1.value,
    0,
    () => {
      nextTick(() => {
        getTimeData();
      });
    },
    null,
    true
  );
};

const getTimeData = async () => {
  date.value = "";
  dsData3.value = useAi(
    template3.value,
    0,
    (val) => {
      date.value = val.join("").replace(/ /g, "");
      getQuestionData();
    },
    null,
    true
  );
};

const cleanQuestionText = (text) => {
  return text
    .replace(/^问题[一二三四五六七八九十\d]*：?\s*/, "")
    .replace(/<[^>]*>/g, "");
};

const cleanAnswerText = (text) => {
  return text
    .replace(/^答案[一二三四五六七八九十\d]*：?\s*/, "")
    .replace(/<[^>]*>/g, "");
};
const getQuestionData = async () => {
  questions.value = [];
  dsData2.value = useAi(
    template2.value,
    6,
    async (val) => {
      const content = val.join("").replace(/ /g, "");
      const lines = content
        .split("\n")
        .filter((item) => item && item.length > 2);
      for (let i = 0; i < lines.length; i += 2) {
        if (i + 1 < lines.length) {
          const questionLine = lines[i];
          const answerLine = lines[i + 1];
          const cleanedQuestion = cleanQuestionText(questionLine);
          const cleanedAnswer = cleanAnswerText(answerLine);
          questions.value.push({
            question: cleanedQuestion,
            answer: cleanedAnswer
          });
        }
      }
      const { data } = await hotPredictDemandPersonApi(params.value);
      predictDemand.value = data;
      const labelsText = Object.keys(data)
        .filter((key) => {
          return convertKey(key) && data[key];
        })
        .map((key) => {
          const keys = convertKey(key);
          if (keys && keys.desc) {
            const names = data[key]
              .map((item) => {
                return item.name;
              })
              .join("、");
            return `<li>${keys.desc}：${names}</li>`;
          }
        })
        .join("");
      let questionsText = questions.value
        .map((item) => `<li>${item.question}</li>`)
        .join("");
      const time = date.value;
      const area = hotAreaData.value.length ? hotAreaData.value.join("、") : "";
      let text = "";
      if (time && area) {
        text = `${time}，${area}的纳税人群体中，`;
      } else if (time && !area) {
        text = `${time}，`;
      } else if (!time && area) {
        text = `${area}的纳税人群体中，`;
      }
      lastContent.value = `<p>${text}符合以下特征的企业办税人员，或将产生相关业务咨询需求： </p><p>诉求主体特征：</p><ul>${labelsText}</ul><p>此类企业预计主要涉及以下几类典型问题咨询：</p><ol>${questionsText}</ol>`;
    },
    null,
    true
  );
};

const isSomeSending = computed(() => {
  //任意一个在吐字
  return (
    dsData1.value.sending || dsData2.value.sending || dsData3.value.sending
  );
});

const handleRetry = () => {
  if (isSomeSending.value) {
    dsData1.value.abort && dsData1.value.abort();
    dsData2.value.abort && dsData2.value.abort();
    dsData3.value.abort && dsData3.value.abort();
  } else {
    dsData1.value.reset && dsData1.value.reset();
    dsData2.value.reset && dsData2.value.reset();
    dsData3.value.reset && dsData3.value.reset();
    initData();
  }
};

watch(
  () => [ready.value, template1.value],
  () => {
    if (!template1.value) {
      return;
    }
    initData();
  },
  { deep: true }
);
</script>

<style lang="scss" scoped>
.intel-right {
  height: 100%;
  width: 350px;
}
.result {
  :deep(h3) {
    font-size: 15px;
  }
}
.content-text {
  :deep(ul) {
    margin: 0;
    padding-left: 20px !important;
    li {
      list-style-type: disc;
    }
  }
  :deep(ol) {
    margin: 0;
    padding-left: 20px !important;
    li {
      list-style-type: decimal;
    }
  }
}
</style>

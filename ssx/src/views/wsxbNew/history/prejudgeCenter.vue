<template>
  <div class="prejudge-center bg-white mt-8 rounded-2xl">
    <div class="font-bold text-lg mb-6 leading-[24px]">
      诉求预判
      <el-tooltip
        content="潜在纳税人可能会咨询的问题及标准化应答方案"
        placement="top"
      >
        <img
          src="@/assets/images/info.png"
          alt=""
          width="18"
          height="18"
          class="ml-1 align-[-3px]"
        />
      </el-tooltip>
    </div>
    <div v-if="!initLoading">
      <div v-for="(item, index) in dsDataList" :key="item.id">
        <PrejudgeItem
          :id="item.id"
          :loading="item.loading"
          :isLoading="isLoading"
          :error="item.error"
          :question="item.question"
          :answer="item.answer"
          :index="index"
          @delete="handleDelete"
          @update="handleUpdate"
          @update-answer="handleUpdateAnswer"
        />
      </div>
    </div>
    <app-loading v-else />
    <div
      class="flex h-[64px] justify-center items-center rounded-[16px] border border-dashed border-[#b7d1ff] bg-[#F4F8FF] cursor-pointer"
      @click="handleAdd"
      v-if="!isLoading"
    >
      <span
        class="w-[28px] h-[28px] rounded-full flex items-center justify-center border border-solid border-[#b7d1ff] text-primary"
      >
        <el-icon><Plus /></el-icon> </span
      ><span class="ml-2 text-primary">增加诉求</span>
    </div>
    <div class="flex justify-center mt-[24px]">
      <el-button
        type="primary"
        round
        size="large"
        :disabled="isLabelEmpty || !hasMenuPerm(moduleList.wsxb.asq.download)"
        @click="handleDownload"
        >将诉人群名单下载</el-button
      >
      <el-button
        type="primary"
        round
        size="large"
        @click="handleReport"
        :loading="isLoading"
        :disabled="isError || !dsDataList.length || isLabelEmpty || isEmpty"
        >生成推送策略</el-button
      >
      <el-button
        type="primary"
        round
        size="large"
        :loading="isLoading"
        :disabled="isError || !dsDataList.length || isEmpty"
        @click="handleGenerateWeb"
        >生成推送网页</el-button
      >
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, onBeforeUnmount } from "vue";
import { Plus } from "@element-plus/icons-vue";
import PrejudgeItem from "./prejudgeItem.vue";
import { guid } from "@/utils/guid";
import { useRouter } from "vue-router";
import { downloadDemanTaxpayerApi, saveAppealPredictionApi } from "@/api/wsxb";
import { useAi } from "@/hooks/useAi";
import { aesEncrypt } from "@/utils/safety.js";
import { stopOutPut } from "@/hooks/useWebsocket";
import { ElMessageBox } from "element-plus";
import { useLongParams } from "@/hooks/useLongParams";
import { hasMenuPerm } from "@/utils/perm";
import { moduleList } from "@/utils";

const router = useRouter();
const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  },
  labels: {
    type: Array,
    default: () => []
  },
  questions: {
    type: Array,
    default: () => []
  }
});

const data = ref([
  ...props.questions.map((item) => ({
    id: guid.newGUID(),
    question: item.question,
    answer: item.answer
  }))
]);

const dsDataList = ref([]);
const initLoading = ref(true);

const isLoading = computed(() => {
  return dsDataList.value.some((item) => item.loading);
});

const isError = computed(() => {
  return dsDataList.value.some((item) => item.error);
});

const isEmpty = computed(() => {
  return dsDataList.value.some((item) => !item.question || !item.answer);
});

const isLabelEmpty = computed(() => {
  return (
    props.labels.filter((item) => {
      return item.values.length > 0;
    }).length === 0
  );
});

const handleDelete = (id) => {
  dsDataList.value = dsDataList.value.filter((item) => item.id !== id);
};

const handleAdd = () => {
  dsDataList.value.push({
    id: guid.newGUID(),
    question: "",
    answer: "",
    error: false,
    loading: false
  });
};

const getAnswer = async (question, isInit = false) => {
  return new Promise((resolve, reject) => {
    useAi(
      question,
      3,
      (content, header) => {
        const { answerType } = header;
        if (isInit && answerType === 4) {
          reject({
            answerType: 4,
            data: content.join("").replace(/<[^>]*>/g, "")
          });
        } else {
          resolve(content.join("").replace(/<[^>]*>/g, ""));
        }
      },
      (errorMessage) => {
        reject({
          content: errorMessage
        });
      }
    );
  });
};

const handleUpdate = async (id, question) => {
  const index = dsDataList.value.findIndex((item) => item.id === id);
  if (index > -1) {
    const item = dsDataList.value[index];
    //重新请求获取答案
    dsDataList.value[index].loading = true;
    dsDataList.value[index].error = false;
    try {
      const answer = await getAnswer(question);
      dsDataList.value[index].question = question;
      dsDataList.value[index] = {
        ...item,
        question,
        answer,
        loading: false,
        error: false
      };
    } catch (error) {
      dsDataList.value[index] = {
        ...item,
        question,
        answer: error.content,
        loading: false,
        error: true
      };
    }
  }
};

const handleUpdateAnswer = (id, answer) => {
  const index = dsDataList.value.findIndex((item) => item.id === id);
  if (index > -1) {
    dsDataList.value[index].answer = answer;
  }
};

const handleDownload = () => {
  let labels = [];
  props.labels.forEach(({ code, values }) => {
    values.forEach((item) => {
      labels.push({
        code: code,
        value: item
      });
    });
  });
  const paramsLabels = props.params.labels;
  downloadDemanTaxpayerApi(
    "将诉人群名单",
    Object.assign(
      {},
      {
        startTime: props.params.startTime,
        endTime: props.params.endTime,
        hotId: props.params.hotId
      },
      {
        labels: paramsLabels.concat(labels)
      }
    )
  );
};

const handleReport = () => {
  const params = {
    hotQuestion: props.params.hotQuestion,
    labels: props.labels,
    hotId: props.params.hotId
  };
  const questions = aesEncrypt(JSON.stringify(dsDataList.value));
  router.push({
    path: "/wsxb/history/report",
    query: {
      labels: aesEncrypt(JSON.stringify(props.labels)),
      params: aesEncrypt(JSON.stringify(params)),
      queryUuid: useLongParams().save(questions)
    }
  });
};

const handleGenerateWeb = () => {
  const uuid = guid.newGUID();
  const list = dsDataList.value.map((item, index) => {
    return {
      uuid,
      xh: index,
      title: item.question,
      content: item.answer
    };
  });
  saveAppealPredictionApi({ list }).then(() => {
    ElMessageBox.confirm("推送网页生成成功, 是否预览？", "提示", {
      confirmText: "预览",
      cancelText: "取消",
      type: "success"
    }).then(() => {
      setTimeout(() => {
        window.open(`/ssx/open/wsxb/history/prejudge?id=${uuid}`, "_blank");
      }, 500);
    });
  });
};

onMounted(async () => {
  initLoading.value = true;
  dsDataList.value = data.value.map((item) => ({
    ...item,
    answer: item.answer || "",
    loading: item.answer ? false : true,
    answerType: 2,
    error: false
  }));
  initLoading.value = false;
});

onBeforeUnmount(() => {
  data.value = [];
  dsDataList.value = [];
  stopOutPut();
});
</script>

<style lang="scss" scoped>
.prejudge-center {
  padding: 24px;
}
</style>

<template>
  <div class="prejudge-center rounded-2xl" v-if="!initLoading">
    <PrejudgeTop
      class="mb-4"
      :total="total"
      :loading="loading"
      :demand="demands"
      :type="1"
      @update="handleUpdate"
      @requested="handleRequested"
    />
    <div class="bg-white p-6 rounded-xl" v-if="isRequested">
      <div class="font-bold text-lg mb-6">
        具体诉求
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
          @update="handleUpdateQuestion"
          @update-answer="handleUpdateAnswer"
        />
      </div>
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
          :disabled="
            isLabelEmpty ||
            loading ||
            !hasMenuPerm(moduleList.wsxb.azc.download)
          "
          @click="handleDownload"
          >将诉人群名单下载</el-button
        >
        <el-button
          type="primary"
          round
          size="large"
          @click="handleReport"
          :loading="isLoading"
          :disabled="
            isError || !dsDataList.length || isLabelEmpty || isEmpty || loading
          "
          >生成推送策略</el-button
        >
        <el-button
          type="primary"
          round
          size="large"
          :loading="isLoading"
          :disabled="isError || !dsDataList.length || isEmpty || loading"
          @click="handleGenerateWeb"
          >生成推送网页</el-button
        >
      </div>
    </div>
  </div>
  <app-loading v-else />
</template>

<script setup>
import { computed, ref, onBeforeUnmount, watch } from "vue";
import { Plus } from "@element-plus/icons-vue";
import PrejudgeItem from "../history/prejudgeItem.vue";
import { guid } from "@/utils/guid";
import { useRouter } from "vue-router";
import {
  downloadDemanTaxpayerApi,
  saveAppealPredictionApi,
  predictDemandPersonApi
} from "@/api/wsxb";
import { useAi } from "@/hooks/useAi";
import { aesEncrypt } from "@/utils/safety.js";
import { stopOutPut } from "@/hooks/useWebsocket";
import { ElMessageBox } from "element-plus";
import PrejudgeTop from "../history/prejudgeTop.vue";
import { cloneDeep } from "lodash";
import { convertKey, moduleList } from "@/utils";
import { useLongParams } from "@/hooks/useLongParams";
import { hasMenuPerm } from "@/utils/perm";
const router = useRouter();
const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  },
  fileData: {
    type: Object,
    default: () => {}
  },
  questions: {
    type: Array,
    default: () => []
  },
  title: {
    type: String,
    default: ""
  },
  demand: {
    type: Array,
    default: () => []
  },
  initLoading: {
    type: Boolean,
    default: false
  },
  total: {
    type: Number,
    default: 0
  }
});

const peopleLabels = ref([]);
const isRequested = ref(false);
const demands = ref([]);
const editData = ref([]);
const loading = ref(false);
const total = ref(0);
const dsDataList = ref([]);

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
    peopleLabels.value.filter((item) => {
      return item.values.length > 0;
    }).length === 0
  );
});

const handleRequested = (labels) => {
  peopleLabels.value = labels;
  isRequested.value = true;
};

const editDataToLabels = (editData) => {
  const labels = [];
  editData.forEach(({ code, values }) => {
    values.forEach((item) => {
      labels.push({
        code,
        value: item
      });
    });
  });
  return labels;
};

const updateFetchData = () => {
  const labels = editDataToLabels(editData.value);
  fetchData(labels);
};

const handleUpdate = (_labels, ed) => {
  editData.value = ed;
  updateFetchData();
};

const fetchData = (labels) => {
  loading.value = true;
  predictDemandPersonApi({
    labels: props.params.labels.concat(labels),
    includeZeroLabel: true
  }).then(({ data }) => {
    loading.value = false;
    if (data) {
      total.value = data.totalNum || 0;
      demands.value = Object.keys(data)
        .filter((key) => {
          return convertKey(key) && data[key];
        })
        .map((key) => {
          const names = data[key]
            .map((item) => {
              return item.name;
            })
            .join(",");
          const count = data[key]
            .map((item) => item.countInt)
            .reduce((a, b) => a + b, 0);
          const keys = convertKey(key);
          return {
            code: keys.code,
            labelDescr: keys.desc,
            value: names,
            count: count,
            list: data[key]
          };
        });
    } else {
      total.value = 0;
      demands.value = [];
    }
  });
};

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

const handleUpdateQuestion = async (id, question) => {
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
  const labels = editDataToLabels(peopleLabels.value);
  const param = Object.assign(
    {},
    { startTime: props.params.startTime, endTime: props.params.endTime },
    {
      labels: [...props.params.labels, ...labels]
    }
  );
  downloadDemanTaxpayerApi("将诉人群名单", param);
};

const handleReport = () => {
  const allData = {
    data: props.fileData,
    params: props.params,
    labels: peopleLabels.value
  };
  const datas = aesEncrypt(
    JSON.stringify({
      questions: dsDataList.value,
      data: allData.data
    })
  );
  router.push({
    name: "WsxbPolicyReport",
    query: {
      params: aesEncrypt(JSON.stringify(allData.params)),
      labels: aesEncrypt(JSON.stringify(allData.labels)),
      queryUuid: useLongParams().save(datas)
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

watch(
  () => props.questions,
  (val) => {
    const question = cloneDeep(val);
    dsDataList.value = question.map((item) => ({
      id: guid.newGUID(),
      question: item.title,
      answer: item.content,
      error: false,
      loading: false,
      answerType: 2
    }));
  },
  { immediate: true }
);

watch(
  () => props.demand,
  (val) => {
    if (val?.length) {
      demands.value = val;
    }
  },
  { immediate: true }
);

watch(
  () => props.total,
  (val) => {
    total.value = val;
  },
  { immediate: true }
);

onBeforeUnmount(() => {
  dsDataList.value = [];
  stopOutPut();
});
</script>

<template>
  <app-container
    ref="containerRef"
    use-blockage-analysisMenu
    use-back
    :on-back="handlePageBack"
    :title="['融合分析']"
    :use-collapse="false"
  >
    <template #left></template>
    <template #right>
      <Right
        ref="rightRef"
        :keyword="inputText"
        :switchVisble="true"
        @detail="handleHistoryDetail"
        @modifyKeyword="handleModifyKeyword"
        @selected="handleSelected"
        @share-detail="handleShareHistoryDetail"
      />
    </template>
    <div class="main-content overflow-y-auto">
      <div class="normal min-h-[700px]" :class="cls">
        <div class="step" v-show="step === 0">
          <Step1 @submit="handleStep1Submit" v-model="step1Value" />
        </div>
        <div class="step" v-show="step === 1">
          <Step2
            :outline="step1Value"
            :auto-request="autoRequest"
            @submit="handleStep2Submit"
            v-model="step2Value"
            ref="step2Ref"
          />
        </div>
        <div class="step" v-if="step === 2">
          <Zlk
            class="item item2"
            :params="params"
            :ready="isTagReady"
            :outline="step1Value"
            ref="zlkRef"
            @change-time="handleTimeChange"
            @request-ready="handleRequestReady"
            @request-unready="handleRequestUnready"
          />
          <div class="report-btn-group">
            <div
              class="custom-pt-button primary"
              @click="handleTempSave"
              :class="{ disabled: !isTagReady || !requestReady }"
            >
              <el-icon v-if="!isTagReady || !requestReady">
                <Loading />
              </el-icon>
              保存草稿
            </div>

            <el-dropdown
              placement="top"
              trigger="contextmenu"
              @command="handleCommand"
              ref="dropdownRef"
              popper-class="custom-dropdown"
            >
              <div
                class="custom-pt-button"
                :class="{ disabled: !isTagReady || !requestReady }"
                @click="handleReportVisible"
              >
                <el-icon v-if="!isTagReady || !requestReady">
                  <Loading />
                </el-icon>
                AI生成报告
              </div>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item
                    v-for="item in largeModelOptions"
                    :key="item.value"
                    :command="item.value"
                    >{{ item.label }}</el-dropdown-item
                  >
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>
      </div>
      <div class="report" v-if="showReport">
        <Report
          :type="type"
          :html="reportHtml"
          :params="reportParams"
          :save-btn="isShowBtn"
          :edit-btn="isShowBtn"
          @back="handleBack"
          @save="handleSave"
        />
      </div>
    </div>
  </app-container>
</template>

<script setup>
import { ref, computed, nextTick, watch, onMounted } from "vue";
import Right from "./right.vue";
import Step1 from "./step1.vue";
import Step2 from "./step2.vue";
import Zlk from "./zlk.vue";
import Report from "./report.vue";
import { useStore } from "vuex";
import {
  area_default,
  reportTypeRhfx,
  largeModelOptions
} from "@/utils/common";
import { defaultTimeRange } from "@/hooks/useDate";
import { getChannelLabel } from "@/utils/labels";
import { ElLoading, ElMessage } from "element-plus";
import {
  flattenTree,
  getLabelTags,
  getLabelValuesIncludeParentNameList,
  getSelectedTreeDataByIds,
  labelsToIds
} from "@/utils/labels";
import { saveDraft, saveReport, getClusterRawDataApi } from "@/api/rhfx";
import { cloneDeep } from "lodash";
import { useRouter } from "vue-router";
import { saveTracking, moduleList } from "@/utils";
import { checkReportLimit } from "@/api/rdbz";
const router = useRouter();
const store = useStore();
const treeData = flattenTree(store.state.labelTree.data);
const areaTreeData = flattenTree(store.state.areaTree.data);
const containerRef = ref();
const labels = ref([]);
const defaultCheckedKeys = ref([]);
const area = ref(area_default());
const keyword = ref("");
const labelTags = ref([]);
const autoRequest = ref(true);
//共享分析不展示保存和编辑的按钮
const isShowBtn = ref(true);
const step = ref(0);
const step2Ref = ref();

//控制 初始化时 列表不请求数据  右侧ai  tag 是否请求完成
const isTagReady = ref(false);

const zlkRef = ref();
const rightRef = ref();

const showReport = ref(false);
const reportData = ref({});
const reportLoading = ref(false);
const reportTitle = ref({});
const reportId = ref("");
const inputText = ref("");

const reportHtml = ref("");

const requestReady = ref(false);

const otherLabelsIncludeParentNameList = ref([]);

//分析方案需要一个year
const zlkStartTime = ref(defaultTimeRange().startTime);
const highlightedKeyword = ref([]);

const type = ref(0);

// deepseek 报告
const reportParams = ref({
  anaylsisDirection: "",
  inputOutline: "",
  generatecheme: "",
  sql: "",
  sqr: "",
  sqfw: "",
  timeRange: "",
  areaRange: "",
  questions: "",
  events: "",
  refData: {}
});

let reqestLoadingInstance = null;
let loadingInstance = null;
let loadingOptions = {
  fullscreen: true
};

const cls = computed(() => {
  if (showReport.value) {
    return "hide";
  }
  return "";
});

const year = computed(() => {
  //zlkStartTime.value 一定有值
  return zlkStartTime.value.split("-")[0];
});

const dropdownRef = ref();
const handleTimeChange = (value) => {
  zlkStartTime.value = value.startTime;
};

const handleShareHistoryDetail = (item) => {
  handleHistoryDetail(item);
  isShowBtn.value = false;
};
const getAreaLabelById = (id) => {
  let data = areaTreeData.find((item) => {
    return item.id.toString() === id.toString();
  });
  if (!data) {
    return area_default();
  }
  return {
    code: data.code,
    id: data.id,
    value: data.value
  };
};

const params = computed(() => {
  return {
    area: area.value,
    labels: labels.value,
    defaultCheckedKeys: defaultCheckedKeys.value,
    labelTags: labelTags.value,
    //提纲
    key: inputText.value,
    highlightedKeyword: highlightedKeyword.value,
    //命中的关键词
    specificDescription: keyword.value
  };
});

// const handleDirectionClear = () => {
//   reportId.value = "";
//   isTagReady.value = false;
//   isOutputStop.value = false;
// };

const setInputText = async (val) => {
  inputText.value = "";
  await nextTick();
  inputText.value = val;
};

//拿到命中的普通标签id、地域标签id和关键字
//初始化地域标签、普通标签转parentNameList、问题列表需要展示的labelTags
// const handleDirectionChange = async (val) => {
//   isTagReady.value = false;
//   reqestLoadingInstance = ElLoading.service(loadingOptions);
//   //点了暂存的数据 又重新分析  需要删除 报告的id
//   reportId.value = "";
//   setInputText(val);
// };

const handleSelected = ({ area, labels, hitKeyword }) => {
  highlightedKeyword.value = hitKeyword.split(",");
  reqestLoadingInstance && reqestLoadingInstance.close();
  // if (!labels.length) {
  //   return;
  // }
  const res = {
    keyword: hitKeyword,
    //2025-06-11  大模型打标 不再默认选中
    //labelIds: labels,
    labelIds: [],
    areaId: area
  };
  setDirectionChangeData(res);
};

const setDirectionChangeData = async (res) => {
  keyword.value = res.keyword;
  defaultCheckedKeys.value = res.labelIds;
  //地域label
  area.value = getAreaLabelById(res.areaId || area_default().id);
  //将纯id集合 转成 树节点数据的集合
  //不包含地域
  const otherLabels = getSelectedTreeDataByIds(res.labelIds, treeData);

  otherLabelsIncludeParentNameList.value = getLabelValuesIncludeParentNameList(
    otherLabels,
    treeData
  );

  //处理逻辑 和  app-label-select树取值方式保持一致
  //查问题列表的 需要传 checkedNodes
  labelTags.value = getLabelTags(otherLabelsIncludeParentNameList.value);

  labels.value = cloneDeep(otherLabels).map((item) => {
    return {
      code: item.code,
      value: item.value
    };
  });
  isTagReady.value = true;
};

const handleModifyKeyword = (word) => {
  keyword.value = word;
  highlightedKeyword.value = word ? word.split(",") : [];
};

// const handleOutputEnd = () => {
//   isOutputStop.value = true;
// };

// 优化后的 createReport 方法
const createReport = async (index) => {
  if (!isTagReady.value) {
    return;
  }
  type.value = index;
  // 重置报告状态

  showReport.value = false;

  reportLoading.value = true;
  reportId.value = "";
  reportHtml.value = "";
  const listData = zlkRef.value.getListData();
  //不需要图表的图片，设置false 性能会好很多很多
  const chartData = await zlkRef.value.getData(false);
  reportData.value = {
    ...listData,
    ...chartData
  };
  reportTitle.value = zlkRef.value.getReportTitle();

  //ds 报告
  //const modelValue = directionRef.value.getValues();
  const timeRange = zlkRef.value.getTime();
  const area = zlkRef.value.getArea();

  // 设置报告基础信息
  const baseInfo = {
    value1: step1Value.value,
    value2: step2Value.value.replace(/<[^>]*>/g, ""),
    timeRange: `${timeRange.startTime}至${timeRange.endTime}`,
    areaRange: area.value
  };

  // 处理报告数据
  const {
    dyfbqk,
    xqlqs,
    sqzl,
    sqrzl = {},
    sqrsflx = [],
    szscztlx = [],
    qyhx = [],
    hyfb = [],
    nsxy = [],
    sfzl = [],
    bsjd = [],
    bsqd = [],
    ywsx = [],
    zcjc = [],
    jjqk = []
  } = reportData.value.charts;

  const dxalsData = reportData.value.dxals;
  const questions = reportData.value.questions;
  const suggestions = reportData.value.suggestions;

  //异动事件和热点问题 需要映射 id和标题
  //建议的主键就是标题 不需要映射
  //const eventsMap = new Map(events.map((item) => [item.id, item.title]));
  const questionsMap = new Map(
    questions.map((item) => [item.hotId, item.hotQuestion])
  );
  const questionsData = [];
  const suggestionsData = [];
  await getClusterRawDataApi({
    hotQuestionIds: questions.map((item) => item.hotId),
    //emergencyIds: events.map((item) => item.id),
    suggestionsTitles: suggestions.map((item) => item.commonTitle),
    isDeepSeek: index !== 0,
    startTime: timeRange.startTime,
    endTime: timeRange.endTime
  }).then((res) => {
    const {
      //emergencySpecificDescription,
      hotQuestionSpecificDescription,
      suggestedSpecificDescription
    } = res.data;

    // for (let key in emergencySpecificDescription) {
    //   const title = eventsMap.get(key);
    //   const list = emergencySpecificDescription[key];
    //   eventsData.push({
    //     title,
    //     list
    //   });
    // }
    for (let key in hotQuestionSpecificDescription) {
      const title = questionsMap.get(key);
      const list = hotQuestionSpecificDescription[key];
      questionsData.push({
        title,
        list
      });
    }
    for (let key in suggestedSpecificDescription) {
      const title = key;
      const list = suggestedSpecificDescription[key];
      suggestionsData.push({
        title,
        list
      });
    }
  });
  const newData = {
    chartData: {
      sql: {
        dyfbqk,
        xqlqs,
        sqzl
      },
      sqr: {
        sqrzl,
        sqrsflx,
        szscztlx,
        qyhx,
        hyfb,
        nsxy
      },
      sqfw: {
        sfzl,
        bsjd,
        bsqd,
        ywsx,
        zcjc,
        jjqk
      }
    },
    baseInfo,
    //eventsData,
    dxalsData,
    questionsData,
    suggestionsData
  };
  reportParams.value = newData;
  reportLoading.value = false;
  await nextTick();
  showReport.value = true;
};

const handleBack = () => {
  showReport.value = false;
};

//暂存 需要还原参数
const handleTempSave = () => {
  //啥都不干 不给保存
  if (!isTagReady.value) {
    return;
  }
  //const { value1, value2 } = directionRef.value.getValues();
  const value1 = step1Value.value;
  const value2 = step2Value.value;
  const range = zlkRef.value.getTime();
  const labels = zlkRef.value.getLabels();
  const reportTitle = zlkRef.value.getReportTitle();
  const area = zlkRef.value.getArea();
  const selectedChartKeys = zlkRef.value.getSelectedChartKeys();
  const channelLabel = getChannelLabel();
  let params = {
    id: reportId.value || "",
    status: "0",
    bgTitle: reportTitle.title,
    srfxtg: value1,
    scfxfa: value2,
    startTime: range.startTime,
    endTime: range.endTime,
    hitTag: keyword.value,
    dataBsfw: selectedChartKeys.sqfw.join(","),
    dataSuql: selectedChartKeys.sql.join(","),
    dataSuqr: selectedChartKeys.sqr.join(","),
    areaLabel: JSON.stringify(area),
    labels: labels.length ? JSON.stringify(labels) : "",
    demandSourceChannel: channelLabel ? channelLabel.id : "",
    businesstype: reportTypeRhfx
  };
  saveDraft(params).then((res) => {
    reportId.value = res.data;
    ElMessage.success("保存草稿成功");
    rightRef.value.refreshHistory();
  });
};

//保存报告  只需要 html和base64
const handleSave = (title, { html, isEdit, base64 }) => {
  let params = {
    id: reportId.value || "",
    status: isEdit ? "2" : "1",
    bgTitle: title,
    report: html,
    pdfbase64str: base64,
    businesstype: reportTypeRhfx
  };
  saveReport(params).then((res) => {
    reportId.value = res.data;
    rightRef.value.refreshHistory();
    ElMessage.success("保存入库成功");
  });
};

const handleReportVisible = async () => {
  if (!isTagReady.value) {
    return;
  }
  await checkReportLimit();
  dropdownRef.value.handleOpen();
};

const handleCommand = (index) => {
  createReport(index);
};

const handleRequestReady = () => {
  requestReady.value = true;
};

const handleRequestUnready = () => {
  requestReady.value = false;
};

const handleHistoryDetail = async (item) => {
  isShowBtn.value = true;
  const {
    areaLabel,
    hitTag,
    dataBsfw,
    dataSuql,
    dataSuqr,
    scfxfa,
    srfxtg,
    status,
    startTime,
    endTime,
    labels,
    id,
    demandSourceChannel,
    bgTitle,
    report //报告的html
  } = item;
  //暂存
  if (status === "0") {
    highlightedKeyword.value = hitTag ? hitTag.split(",") : [];
    if (step.value === 1 && step2Ref.value) {
      step2Ref.value.stop();
    }
    autoRequest.value = false;
    step.value = 2;
    await nextTick();
    showReport.value = false;
    //时间赋值
    if (startTime && endTime) {
      zlkRef.value.setTime({
        startTime,
        endTime
      });
    }
    //提纲赋值
    // directionRef.value.setValues({
    //   value1: srfxtg,
    //   value2: scfxfa
    // });
    step1Value.value = srfxtg;
    step2Value.value = scfxfa;

    //label area keyword 赋值
    let returnLabels = labels ? JSON.parse(labels) : [];
    containerRef.value.setSourceChannel(demandSourceChannel || "");
    //将labels 转成 id的集合 和 初始化保持一致
    let labelIds = returnLabels ? labelsToIds(returnLabels, treeData) : [];
    let area = areaLabel ? JSON.parse(areaLabel) : {};
    let areaId = area.id || area_default().id;
    //暂存报告 不请求ai助手
    inputText.value = "";
    setDirectionChangeData({
      areaId: areaId,
      keyword: hitTag,
      labelIds: labelIds
    });
    //图表选中
    let sql = dataSuql ? dataSuql.split(",") : [];
    let sqr = dataSuqr ? dataSuqr.split(",") : [];
    let sqfw = dataBsfw ? dataBsfw.split(",") : [];
    reportId.value = id;
    nextTick(() => {
      zlkRef.value.setSelectedChartKeys({
        sql,
        sqr,
        sqfw
      });
    });
  } else {
    showReport.value = false;
    nextTick(() => {
      reportTitle.value.title = bgTitle;
      reportId.value = id;
      reportHtml.value = report || "";
      showReport.value = true;
    });
  }
};

const step1Value = ref("");
const step2Value = ref("");
const handleStep1Submit = (value) => {
  step1Value.value = value;
  step.value = 1;
};

const handleStep2Submit = (value) => {
  step2Value.value = value;
  step.value = 2;
  reqestLoadingInstance = ElLoading.service(loadingOptions);
  setInputText(step1Value.value);
};

const handlePageBack = () => {
  if (showReport.value) {
    //直接查看已保存的报告
    showReport.value = false;
    return;
  }
  if (step.value > 0) {
    //正常提纲、分析、报告、暂存
    //分析结果页面  返回  需要将 ai 助手的 tag 清空
    if (step.value === 2) {
      inputText.value = "";
    }
    step.value -= 1;
  } else {
    router.push({
      name: "Home"
    });
  }
};

watch(
  () => reportLoading.value,
  (val) => {
    if (val) {
      loadingInstance = ElLoading.service(loadingOptions);
    } else {
      loadingInstance && loadingInstance.close();
    }
  },
  {
    immediate: true
  }
);

onMounted(() => {
  saveTracking(moduleList.rhfx);
});
</script>

<style lang="scss" scoped>
.main-content {
  width: 100%;
  height: 100%;
  position: relative;
  .normal {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    .item {
      margin-bottom: 20px;
      &.item2 {
        flex: 1;
        overflow: hidden;
        margin-bottom: 0;
      }
    }
    .report-btn-group {
      width: 100%;
      display: flex;
      justify-content: center;
      padding: 10px 0;
    }
    &.hide {
      position: absolute;
      top: 0;
      left: 0;
      z-index: -1;
    }
  }
  .report {
    width: 100%;
    height: 100%;
    overflow: hidden;
  }
}

.step {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  .app-textarea {
    width: 100%;
    height: 100%;
  }
}
</style>

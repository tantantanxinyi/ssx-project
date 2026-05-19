<template>
  <app-container
    :use-menu="false"
    use-collapse
    use-blockage-analysisMenu
    use-back
    back-home
    @channel-change="handleChannelChange"
    min-width="1500px"
    :title="['快速分析', '热点捕捉']"
  >
    <template #top>
      <app-hot-search v-model="keyword" @search="handleSearch" width="680px" />
    </template>
    <template #left>
      <Labels
        :default-checked-keys="defaultCheckedKeys"
        @change="handleLabelChange"
        use-template
        ref="labelRef"
      />
    </template>
    <template #right>
      <Right
        v-show="!dataSourceSwitch"
        use-report
        :use-tag-switch="false"
        v-model:switchVisble="switchVisble"
        :total="total"
        :req-loading="reqLoading"
        :question="seachKeyword"
        :disabled="disabled"
        @selected="handleSelected"
        @openReport="handleReport"
        @modifyKeyword="handleModifyKeyword"
      />
    </template>
    <div class="wrap" v-show="!showReport">
      <div class="text-center text-[20px] font-bold mb-[10px]">
        <span class="text-primary">以下为按您需求捕捉到的</span>
        <span class="text-red">热点诉求</span>
      </div>
      <div class="search-wrap">
        <div class="search-left">
          <!-- <app-sort-tag-group
            :tags="tags"
            v-model="tagValue"
            @change="() => setParams()"
          /> -->
        </div>
        <div class="search-right">
          <app-time-popover
            class="search-right-item"
            v-model:startTime="startTime"
            v-model:endTime="endTime"
            @change="() => setParams()"
          />
          <app-area-popover
            class="search-right-item"
            v-model="areaCode"
            @change="handleAreaChange"
          />
          <el-switch
            v-model="dataSourceSwitch"
            size="large"
            inline-prompt
            active-text="对比分析"
            inactive-text="来源对比"
            class="custom-switch"
            @change="handSwitchChange"
          />
        </div>
      </div>
      <div class="content-wrap" v-if="!loading">
        <!--没有labels时 不查list, 否则第一次会无参调一次-->
        <List
          v-if="keyword"
          :immediate="false"
          :keyword="highlightedKeyword"
          :specificDescription="specificDescription"
          :params="params"
          :tags="listTags"
          :queryData="queryData"
          @requested="handleRequested"
        />
        <List
          v-if="dataSourceSwitch && keyword"
          :keyword="highlightedKeyword"
          :specificDescription="specificDescription"
          :params="params2"
          :tags="listTags"
          :queryData="queryData2"
          @requested="handleRequested2"
        />
        <div v-if="!keyword" class="w-full">
          <app-empty />
        </div>
      </div>
      <div v-else style="flex: 1">
        <app-loading height="100%" />
      </div>
    </div>
    <div class="relative h-full -z-1">
      <Chart
        :params="params"
        ref="chartRef"
        v-if="showCharts"
        @ready="handleReady"
      />
      <Report
        v-if="showReport"
        :data="reportData"
        :loading="reportLoading"
        :params="params"
        :other-labels-include-parent-name-list="
          otherLabelsIncludeParentNameList
        "
        :keyword="seachKeyword"
        @back="handleBack"
      />
    </div>
  </app-container>
</template>

<script setup>
defineOptions({
  name: "EntryQuery"
});
import { computed, nextTick, onMounted, ref, watch } from "vue";
import { useRoute } from "vue-router";
import Labels from "./labels.vue";
import List from "./list.vue";
import Chart from "./chart.vue";
import Report from "./report.vue";
import Cookies from "js-cookie";
import { cloneDeep } from "lodash";
import { defaultTimeRange } from "@/hooks/useDate";
import { ElLoading } from "element-plus";
import { saveTracking, moduleList } from "@/utils";
import {
  sourceChannelList,
  codeDemandSourceChannel,
  area_default,
  codeMap,
  area_parent_default
} from "@/utils/common";
import { flattenTree, getProvinceByCode } from "@/utils/labels";
import { wtfxSqlDy, getHotDetectionTop5Api } from "@/api/wtfx";
import { useStore } from "vuex";
import Right from "./right.vue";
import { useLogin } from "@/utils";
import { checkReportLimit } from "@/api/rdbz";
const store = useStore();

let loading = ref(true);
let loadingInstance = null;
let loadingOptions = {
  fullscreen: true
};

const route = useRoute();
const keyword = ref(route.query?.keyword || "");

const areaTreeData = computed(() => {
  if (useLogin()) {
    return flattenTree(store.state.areaTree.allAreaData);
  } else {
    return flattenTree(store.state.areaTree.data);
  }
});

const disabled = ref(false);
const reqLoading = ref(true);
//通过areaCode 赋值
const areaCode = ref(area_default().id);
//通过change 设置详细地域信息  默认全国
const area = ref(area_default());
const tags = [
  // {
  //   key: "score",
  //   title: "关联度"
  // },
  {
    key: "sql",
    title: "诉求量"
  },
  {
    key: "bhl",
    title: "环比"
  },
  {
    key: "jjl",
    title: "解决率"
  }
];

const switchVisble = ref(true);

const handleChannelChange = () => {
  dataSourceSwitch.value = false;
  nextTick(() => {
    setParams();
  });
};

const tagValue = ref({
  key: "sql",
  type: "desc"
});
//必须得点搜索后 才反应到list上
const seachKeyword = ref(keyword.value);
//20251120 从搜索关键字替换为诉求关键点分词
const highlightedKeyword = ref([]);
//const seachKeyword = ref([]);
const startTime = ref(defaultTimeRange().startTime);
const endTime = ref(defaultTimeRange().endTime);
const total = ref(0);
//左侧树选中的label
const checkedLabels = ref([]);

const labelRef = ref();
//来源比对
const dataSourceSwitch = ref(false);
//智能助手命中的label
const defaultCheckedKeys = ref([]);
//列表下方的tag
const listTags = ref([]);

//列表详情页需要
const queryData = ref({});
const queryData2 = ref({});

//第一个列表参数
const params = ref({});
//第二个列表参数
const params2 = ref({});

// 选中的树texts
const checkedTexts = ref([]);

const showReport = ref(false);
const showCharts = ref(false);

const chartRef = ref();

// const reportTitle = ref({
//   title: "",
//   subtitle: ""
// });

const reportArea = ref(area_default());

const reportLoading = ref(false);

const reportData = ref({});

const otherLabelsIncludeParentNameList = ref([]);

const specificDescription = ref("");

const hitKeyword = ref("");
const province = ref(area_parent_default().name);

const getAreaLabelById = (id) => {
  let data = {};
  if (!id) {
    data = area_default().id;
  } else {
    data = areaTreeData.value.find((item) => {
      return item.id.toString() === id.toString();
    });
  }
  return {
    code: data.code,
    id: data.id,
    value: data.value
  };
};

const demandSourceChannelText1 = ref("");
const demandSourceChannelText2 = ref("");

//第一个列表渠道
const setDemandSourceChannelText1 = () => {
  let demandSourceChannelCode = Cookies.get(codeDemandSourceChannel);
  if (!demandSourceChannelCode) {
    if (!dataSourceSwitch.value) {
      demandSourceChannelCode = sourceChannelList[0].id;
    } else {
      demandSourceChannelCode = sourceChannelList[1].id;
    }
  }
  demandSourceChannelText1.value = sourceChannelList.find(
    (item) => item.id.toString() === demandSourceChannelCode.toString()
  ).name;
};

//第二个列表渠道
const setDemandSourceChannelText2 = () => {
  let demandSourceChannelCode = "";
  if (
    !demandSourceChannelText1.value ||
    demandSourceChannelText1.value === sourceChannelList[1].name
  ) {
    demandSourceChannelCode = sourceChannelList[2].id;
  } else if (demandSourceChannelText1.value === sourceChannelList[2].name) {
    demandSourceChannelCode = sourceChannelList[1].id;
  }
  demandSourceChannelText2.value = sourceChannelList.find(
    (item) => item.id.toString() === demandSourceChannelCode.toString()
  ).name;
};

//组装 labels 包含 地域、渠道、左侧选中的label
const getLabels = (demandSourceChannelText) => {
  let sourceChannelLabel = {
    code: codeDemandSourceChannel,
    value: demandSourceChannelText
  };
  if (demandSourceChannelText === "诉求来源渠道") {
    return [area.value].concat(checkedLabels.value);
  }

  return [area.value, sourceChannelLabel].concat(checkedLabels.value);
};

const getBaseParams = (channelText) => {
  let p = {
    startTime: startTime.value,
    endTime: endTime.value,
    //orderType: tagValue.value.type,
    //orderKey: tagValue.value.key,
    subKey: keyword.value,
    labels: getLabels(channelText),
    area: reportArea.value
    //specificDescription: specificDescription.value
  };
  if (province.value) {
    p.province = province.value;
  }
  return p;
};

const clearParams = () => {
  switchVisble.value = true;
  //defaultCheckedKeys.value = [];
  checkedLabels.value = [];
  areaCode.value = area_default().id;
  area.value = getAreaLabelById(areaCode.value);
  province.value = getProvinceByCode(areaCode.value, areaTreeData.value);
  reportArea.value = area.value;
};

const handleSearch = () => {
  seachKeyword.value = "";
  if (!keyword.value) {
    return;
  }
  saveTracking(moduleList.ksfx.rdbz.self);
  loading.value = true;
  clearParams();
  //setLabelInfos();
  nextTick(() => {
    seachKeyword.value = keyword.value;
  });
};

const setParams = () => {
  setDemandSourceChannelText1();
  params.value = getBaseParams(demandSourceChannelText1.value);
  //如果是对比状态  同时需要修改params2
  if (dataSourceSwitch.value) {
    setParams2();
  }
  seachKeyword.value = keyword.value;
};

const setParams2 = () => {
  setDemandSourceChannelText2();
  params2.value = getBaseParams(demandSourceChannelText2.value);
};

//地域变化
const handleAreaChange = (
  node,
  parent,
  _parentData,
  _fullFormatValue,
  fullFormatValueLabels
) => {
  area.value = {
    code: node.code,
    id: node.id,
    value: node.value
  };
  province.value = parent.name;
  reportArea.value = fullFormatValueLabels;
  setParams();
};

const handSwitchChange = (val) => {
  setDemandSourceChannelText1();
  if (val) {
    //不为全部时 需要重新加载 第一个列表
    if (demandSourceChannelText1.value !== sourceChannelList[0].name) {
      setParams();
    }
    //params2 初始化
    setParams2();
  } else {
    setParams();
  }
};

const setLabelInfos = () => {
  if (!keyword.value) {
    return;
  }
  nextTick(() => {
    //每个列表下方的标签
    listTags.value = labelRef.value.getCheckedTags();
    let labelValues = labelRef.value.getValues();
    //设置defaultCheckedKeys不会触发 labelTree的change事件 手动触发一下
    handleLabelChange(labelValues, true);
    otherLabelsIncludeParentNameList.value = labelValues;
    checkedTexts.value = labelRef.value.getTextes();
  });
};

//将智能助理的命中标签设置为左侧树的选中项
const handleSelected = (selected) => {
  loading.value = false;
  const { labels, area: code, hitKeyword } = selected;
  highlightedKeyword.value = hitKeyword.split(",");
  //2025-06-11  大模型打标 不再默认选中
  //defaultCheckedKeys.value = labels;
  //defaultCheckedKeys.value = [];
  specificDescription.value = hitKeyword;
  areaCode.value = code || area_default().id;
  area.value = getAreaLabelById(areaCode.value);
  province.value = getProvinceByCode(areaCode.value, areaTreeData.value);
  reportArea.value = [area.value];
  setLabelInfos();
};

const getTreeTexts = () => {
  if (labelRef.value) {
    let nodes = [];
    const labels = labelRef.value.getTextes();
    labels.forEach((item) => {
      if (Array.from(codeMap.values()).includes(item.pid.toString())) {
        nodes.push(item.value.replace(/,/g, "&"));
      }
    });
    return nodes;
  }
  return [];
};

const resetReport = () => {
  showReport.value = false;
  showCharts.value = false;
};

//左侧label变化
const handleLabelChange = (labels) => {
  reqLoading.value = true;
  let tempLabels = [];
  labels.forEach((item) => {
    tempLabels.push({
      code: item.code,
      value: item.value
    });
  });
  checkedLabels.value = tempLabels;
  resetReport();
  setParams();
  listTags.value = getTreeTexts();
  otherLabelsIncludeParentNameList.value = labelRef.value.getValues();
  checkedTexts.value = labelRef.value.getTextes();
};

const firstPageList = ref([]);

//获取列表的总数 智能助理需要展示
const handleRequested = (data) => {
  reqLoading.value = false;
  if (data.pageNum === 1) {
    firstPageList.value = data.data;
  }
  total.value = data.total || 0;
  queryData.value = {
    startTime: startTime.value,
    endTime: endTime.value,
    labels: cloneDeep(params.value.labels),
    dataSourceSwitch: dataSourceSwitch.value,
    checkedNodes: labelRef.value.getCheckedTags(),
    region: params.value.labels[0].value
  };
};

//获取列表的总数 智能助理需要展示
const handleRequested2 = (data) => {
  if (data.pageNum === 1) {
    firstPageList.value = data.data;
  }
  total.value = data.total || 0;
  queryData2.value = {
    startTime: startTime.value,
    endTime: endTime.value,
    labels: cloneDeep(params2.value.labels),
    dataSourceSwitch: dataSourceSwitch.value,
    checkedNodes: labelRef.value.getCheckedTags(),
    region: params.value.labels[0].value
  };
};

//点击报告，显示图表，监听图表的 ready事件  打开报告
const handleReport = async (word) => {
  await checkReportLimit();
  reportLoading.value = true;
  showCharts.value = true;
  hitKeyword.value = word;
};

const handleReady = async () => {
  // 报告标题
  // reportTitle.value.title = `${keyword.value}的诉求问题分析报告`;
  // reportTitle.value.subtitle = `${params.value.startTime}至${params.value.endTime}`;
  //地域top5
  const { data } = await wtfxSqlDy(params.value);
  const { data: hotQuestions } = await getHotDetectionTop5Api(params.value);
  const chartData = await chartRef.value.getData(false);
  reportData.value = {
    chartData,
    hotQuestions: hotQuestions,
    areaTop5: data
  };
  reportLoading.value = false;
  showReport.value = true;
};

const handleBack = () => {
  resetReport();
};

const handleModifyKeyword = (hitkeyword) => {
  specificDescription.value = hitkeyword;
  highlightedKeyword.value = hitkeyword.split(",");
  setParams();
};

watch(
  () => showReport.value,
  (val) => {
    disabled.value = val;
  }
);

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
  if (!keyword.value) {
    loading.value = false;
  }
});
</script>

<style lang="scss" scoped>
.wrap {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  .search-wrap {
    display: flex;
    align-items: center;
    .search-left {
      flex: 1;
    }
    .search-right {
      display: flex;
      align-items: center;
      :deep(.search-right-item) {
        margin-right: 20px;
      }
    }
  }
  .content-wrap {
    flex: 1;
    overflow: hidden;
    display: flex;
    width: 100%;
    .entry-list {
      flex: 1;
      &:nth-child(2) {
        margin-left: 20px;
      }
    }
  }
}
</style>

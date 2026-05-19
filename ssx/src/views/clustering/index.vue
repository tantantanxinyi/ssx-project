<template>
  <app-container use-back back-home :title="['实时聚类（beta）']">
    <template #left>
      <Labels
        :default-checked-keys="defaultCheckedKeys"
        :labelDiasbled="isHistory"
        @change="handleLabelChange"
        ref="labelRef"
      />
    </template>
    <template #right>
      <Right
        ref="rightRef"
        :use-report="false"
        :use-tag-switch="false"
        use-clustering
        useDefaultTags
        :defaultTags="descriptionTags"
        v-model:switchVisble="switchVisble"
        :total="total"
        :delete-disabled="isHistory"
        :disabled="isHistory"
        :question="seachKeyword"
        :clusetering-params="cluseteringParams"
        :clusetering-uuid="uuid"
        @selected="handleSelected"
        @modifyKeyword="handleModifyKeyword"
        @clustering-report="handleReport"
        @clustering-finished="handleFinished"
        @clustering-error="handleError"
      />
    </template>

    <div class="wrap">
      <div class="text-center text-[20px] font-bold mb-[10px]">
        <span class="text-primary">以下为按您输入的关键词捕捉到的</span>
        <span class="text-red">原始诉求</span>
        <span class="text-primary" v-if="total > 0">，共{{ total }}条。</span>
      </div>
      <div class="search-wrap">
        <div class="search-left">
          <app-sort-tag-group :tags="tags" v-model="tagValue" />
        </div>
        <div class="search-right">
          <app-time-popover
            class="search-right-item"
            v-model:startTime="startTime"
            v-model:endTime="endTime"
            :disabled="isHistory"
          />
          <app-area-popover
            v-model="areaCode"
            :disabled="isHistory"
            @change="handleAreaChange"
          />
        </div>
      </div>
      <div class="content-wrap flex flex-col">
        <div class="flex-shrink-0 text-right py-[4px]">
          <el-button
            size="small"
            type="primary"
            :icon="Aim"
            :disabled="total < 1 || !clusteringFinished"
            @click="handleAim"
            >聚类</el-button
          >
          <el-button
            size="small"
            type="primary"
            plain
            :icon="Download"
            :disabled="
              total < 1 || !hasMenuPerm(moduleList.ksfx.ssjl.demand_download)
            "
            @click="handleDownload"
            >下载</el-button
          >
        </div>
        <div class="flex-1 overflow-hidden">
          <QuestionDetailList
            v-if="!loading && specificDescription"
            :params="params"
            :type="1"
            @requested="handleRequested"
          />
          <app-loading v-if="loading" height="100%" />
        </div>
      </div>
    </div>
    <ReportDialog v-model="visible" width="1000px" :template="template" />
  </app-container>
</template>

<script setup>
import { ref, computed, nextTick, onUnmounted, watch } from "vue";
import { useRoute } from "vue-router";
import Labels from "@/views/entryQuery/labels.vue";
import Right from "@/views/entryQuery/right.vue";
import { Aim, Download } from "@element-plus/icons-vue";
import QuestionDetailList from "@/views/intelligentAnalysis/questionDetailList.vue";
import { area_default, codeMap, area_parent_default } from "@/utils/common";
import { flattenTree, getProvinceByCode } from "@/utils/labels";
import { useLogin, moduleList } from "@/utils";
import { defaultTimeRange } from "@/hooks/useDate";
import { ElMessageBox, ElButton } from "element-plus";
import ReportDialog from "./reportDialog.vue";
import { getClusteringPrompt } from "@/api/prompt";
import { downloadRawDemands } from "@/api/wtfx";
import { cloneDeep } from "lodash";
import { checkReportLimit, saveCluster } from "@/api/rdbz";
import { aesDecrypt } from "@/utils/safety.js";
import { useLongParams } from "@/hooks/useLongParams";
import { useStore } from "vuex";
import { hasMenuPerm } from "@/utils/perm";

const store = useStore();
const route = useRoute();

const loading = ref(true);

const keyword = ref(route.query?.keyword || "");
const uuid = ref(route.query?.uuid || "");
const queryUuid = ref(route.query?.queryUuid || "");
const queryData = useLongParams().get(queryUuid.value);
const decodeData = ref(queryData ? JSON.parse(aesDecrypt(queryData)) : {});
const labelRef = ref();
const historyArea = ref(decodeData.value.areaLabel || area_default());
const historyLabels = ref(decodeData.value.labels || []);
const historyStratTime = ref(decodeData.value.startTime || "");
const historyEndTime = ref(decodeData.value.endTime || "");
const historyDescription = ref(decodeData.value.description || "");
const isHistory = ref(decodeData.value.isHistory || false);
const historyLabelsName = ref(decodeData.value.labelsName || []);
const seachKeyword = ref(keyword.value);
//20251120 从搜索关键字替换为诉求关键点分词
const highlightedKeyword = ref([]);
const total = ref(0);

//列表下方的tag
const listTags = ref([]);
const otherLabelsIncludeParentNameList = ref([]);
// 选中的树texts
const checkedTexts = ref([]);

const switchVisble = ref(true);

const specificDescription = ref(historyDescription.value || "");
// const hitKeyword = ref("");
const province = ref(area_parent_default().name);

//通过areaCode 赋值
const areaCode = ref(historyArea.value?.id || area_default().id);
//通过change 设置详细地域信息  默认全国
const area = ref(historyArea.value || area_default());
const startTime = ref(historyStratTime.value || defaultTimeRange().startTime);
const endTime = ref(historyEndTime.value || defaultTimeRange().endTime);
const visible = ref(false);
const template = ref("");
const clusteringFinished = ref(true);
const rightRef = ref();

//智能助手命中的label
const defaultCheckedKeys = ref(historyLabels.value || []);
//左侧树选中的label
const checkedLabels = ref(historyLabelsName.value || []);
const descriptionTags = computed(() => {
  if (specificDescription.value) {
    return specificDescription.value.split(",");
  }
  return [];
});

const tags = [
  {
    key: "gdkssj",
    title: "时间"
  }
];
const tagValue = ref({
  key: "gdkssj",
  type: "desc"
});

const areaTreeData = computed(() => {
  if (useLogin()) {
    return flattenTree(store.state.areaTree.allAreaData);
  } else {
    return flattenTree(store.state.areaTree.data);
  }
});

const params = computed(() => {
  return {
    startTime: startTime.value,
    endTime: endTime.value,
    labels: [area.value].concat(checkedLabels.value),
    orderKey: tagValue.value.key,
    orderType: tagValue.value.type,
    specificDescription: specificDescription.value
  };
});

const cluseteringParams = ref(isHistory.value ? cloneDeep(params.value) : {});

const handleSelected = (selected) => {
  loading.value = false;
  const { labels, area: code, hitKeyword } = selected;
  highlightedKeyword.value = hitKeyword.split(",");
  //2025-06-11  大模型打标 不再默认选中
  // defaultCheckedKeys.value = labels;
  //defaultCheckedKeys.value = [];
  if (!isHistory.value) {
    specificDescription.value = hitKeyword;
    areaCode.value = code || area_default().id;
    area.value = getAreaLabelById(areaCode.value);
    province.value = getProvinceByCode(areaCode.value, areaTreeData.value);
  }
  setLabelInfos();
};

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

const setLabelInfos = () => {
  if (!keyword.value) {
    return;
  }
  nextTick(() => {
    //每个列表下方的标签
    listTags.value = labelRef.value.getCheckedTags();
    let labelValues = labelRef.value.getValues();
    //设置defaultCheckedKeys不会触发 labelTree的change事件 手动触发一下
    //handleLabelChange(labelValues, true);
    otherLabelsIncludeParentNameList.value = labelValues;
    checkedTexts.value = labelRef.value.getTextes();
  });
};

const handleRequested = (data) => {
  total.value = data.total || 0;
};

const handleModifyKeyword = (hitKeyword) => {
  highlightedKeyword.value = hitKeyword.split(",");
  specificDescription.value = hitKeyword;
};

//左侧label变化
const handleLabelChange = (labels) => {
  let tempLabels = [];
  labels.forEach((item) => {
    tempLabels.push({
      code: item.code,
      value: item.value
    });
  });
  checkedLabels.value = tempLabels;
  //resetReport();
  //setParams();
  listTags.value = getTreeTexts();
  otherLabelsIncludeParentNameList.value = labelRef.value.getValues();
  checkedTexts.value = labelRef.value.getTextes();
};
const handleAreaChange = (node) => {
  area.value = {
    code: node.code,
    id: node.id,
    value: node.value
  };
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

const handleAim = () => {
  if (total.value > 10000) {
    ElMessageBox.alert(
      "您所查询的诉求超过1万条，实时聚类需要较长时间，且耗费大量算力，请联系税诉析服务方线下聚类",
      "提示"
    );
    return;
  }
  //复制一份  当聚类时，原始条件不要影响到聚类panel
  cluseteringParams.value = cloneDeep(params.value);
  clusteringFinished.value = false;
  rightRef.value.doClustering();
};

const handleReport = async (data) => {
  await checkReportLimit();
  template.value = await getClusteringPrompt({
    specificDescription: data.specificDescription,
    data: data.data
  });
  visible.value = true;
};

const handleFinished = () => {
  clusteringFinished.value = true;
};

const handleError = () => {
  clusteringFinished.value = true;
};

const saveClusterLog = () => {
  const labels = otherLabelsIncludeParentNameList.value.map((item) => item.id);
  let queryParams = Object.assign({}, params.value, {
    businesstype: "6",
    bgTitle: keyword.value,
    labels: labels.join(","),
    areaLabel: JSON.stringify(area.value),
    hitTag: params.value.specificDescription
  });
  if (uuid.value) {
    queryParams.id = uuid.value;
  }
  saveCluster(queryParams).then((res) => {
    const data = res.data;
    if (!uuid.value) {
      uuid.value = data;
    }
  });
};

const handleDownload = () => {
  downloadRawDemands(params.value);
};

watch(
  () => route,
  (val) => {
    if (val.query.keyword) {
      keyword.value = val.query.keyword;
      seachKeyword.value = keyword.value;
    }
    if (val.query.uuid) {
      uuid.value = val.query.uuid;
    }
    if (val.query.queryUuid) {
      const encodeData = useLongParams().get(val.query.queryUuid);
      const param = JSON.parse(aesDecrypt(encodeData));
      isHistory.value = true;
      if (param.startTime) {
        startTime.value = param.startTime;
      }
      if (param.endTime) {
        endTime.value = param.endTime;
      }
      if (param.areaLabel) {
        area.value = param.areaLabel;
        areaCode.value = area.value.id;
      }
      if (param.labels && param.labels.length) {
        defaultCheckedKeys.value = param.labels;
        checkedLabels.value = param.labelsName;
      } else {
        defaultCheckedKeys.value = [];
        checkedLabels.value = [];
      }
      if (param.description) {
        specificDescription.value = param.description;
      } else {
        specificDescription.value = "";
      }
      cluseteringParams.value = cloneDeep(params.value);
    }
    nextTick(() => {
      rightRef.value.reloadClustering();
    });
  },
  {
    deep: true
  }
);

watch(
  () => params.value,
  () => {
    if (!route.query?.uuid) {
      saveClusterLog();
    }
  }
);

onUnmounted(() => {
  ElMessageBox.close();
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
    height: 32px;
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

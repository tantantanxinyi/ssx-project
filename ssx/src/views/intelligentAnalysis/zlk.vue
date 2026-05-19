<template>
  <div class="zlk">
    <div class="result"><img src="@/assets/images/result.png" />分析结果</div>
    <div class="top">
      <div class="search">
        <app-time-popover
          class="search-item"
          v-model:startTime="startTime"
          v-model:endTime="endTime"
          @change="handleTimeChange"
        />
        <app-area-popover
          class="search-item"
          v-model="areaCode"
          @change="handleAreaChange"
        />
        <app-label-popover
          class="search-item"
          :default-checked-keys="params.defaultCheckedKeys"
          @change="handleLabelChange"
        />
      </div>
    </div>
    <div class="content">
      <div class="tabs">
        <app-tabs class="zlk-tabs" v-model="active">
          <app-tab-pane label="诉求数据" :name="0">
            <Charts
              v-if="ready"
              :params="chartParams"
              :areaCode="areaCode"
              :text="`根据${outline}未查询到诉求数据`"
              ref="chartsRef"
              @ready="handleReady(0)"
              @unready="handleUnready(0)"
            />
            <app-empty v-else :text="`根据${outline}未查询到诉求数据`" />
          </app-tab-pane>
          <app-tab-pane label="热点问题" :name="1">
            <Questions
              :labelTags="params.labelTags"
              :keyword="params.highlightedKeyword"
              :params="pageListParams"
              :text="`根据${outline}未查询到热点问题数据`"
              ref="questionsRef"
              v-if="ready"
              @ready="handleReady(1)"
              @unready="handleUnready(1)"
            />
            <app-empty v-else :text="`根据${outline}未查询到热点问题数据`" />
          </app-tab-pane>

          <app-tab-pane label="意见建议" :name="2">
            <Suggestion
              :labelTags="params.labelTags"
              :params="pageListParams"
              ref="suggestionRef"
              :text="`根据${outline}未查询到意见建议数据`"
              v-if="ready"
              @ready="handleReady(2)"
              @unready="handleUnready(2)"
            />
            <app-empty v-else :text="`根据${outline}未查询到意见建议数据`" />
          </app-tab-pane>
          <app-tab-pane label="典型案例" :name="3">
            <Dxal
              :labelTags="params.labelTags"
              :params="pageListParams"
              ref="dxalRef"
              :text="`根据${outline}未查询到典型案例数据`"
              v-if="ready"
              @ready="handleReady(3)"
              @unready="handleUnready(3)"
            />
            <app-empty v-else :text="`根据${outline}未查询到典型案例数据`" />
          </app-tab-pane>
          <app-tab-pane label="税费政策" :name="4">
            <Policy
              :labelTags="params.labelTags"
              :params="pageListParams"
              ref="policyRef"
              :text="`根据${outline}未查询到税费政策数据`"
              v-if="ready"
              @ready="handleReady(4)"
              @unready="handleUnready(4)"
            />
            <app-empty v-else :text="`根据${outline}未查询到税费政策数据`" />
          </app-tab-pane>
          <app-tab-pane label="异动事件" :name="5">
            <Events
              :params="pageListParams"
              v-if="ready"
              :text="`根据${outline}未查询到异动事件数据`"
              @ready="handleReady(5)"
              @unready="handleUnready(5)"
            />
            <app-empty v-else :text="`根据${outline}未查询到异动事件数据`" />
          </app-tab-pane>
          <app-tab-pane label="堵点分析" :name="6">
            <Blockage
              :params="pageListParams"
              v-if="ready"
              :text="`根据${outline}未查询到堵点分析数据`"
              @ready="handleReady(6)"
              @unready="handleUnready(6)" />
            <app-empty v-else :text="`根据${outline}未查询到堵点分析数据`"
          /></app-tab-pane>
        </app-tabs>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, computed, toRefs, nextTick } from "vue";
import Questions from "./questions.vue";
import Charts from "./charts.vue";
import Events from "./events.vue";
import Suggestion from "./suggestion.vue";
import Policy from "./policy.vue";
import Dxal from "./dxal.vue";
import Blockage from "./blockage.vue";

import { area_default, area_parent_default } from "@/utils/common";
import { defaultTimeRange } from "@/hooks/useDate";
const emit = defineEmits(["changeTime", "request-ready", "request-unready"]);
const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  },
  ready: {
    type: Boolean,
    default: false
  },
  outline: {
    type: String,
    default: ""
  }
});

const { params } = toRefs(props);

const active = ref(0);
const startTime = ref(defaultTimeRange().startTime);
const endTime = ref(defaultTimeRange().endTime);
const areaCode = ref(area_default().id);
const areaLabel = ref(area_default());
const chartsRef = ref();
const questionsRef = ref();
const dxalRef = ref();
const suggestionRef = ref();
const province = ref(area_parent_default().name);
//是否全部就绪
const readyMap = ref({
  0: false,
  1: false,
  2: false,
  3: false,
  4: false,
  5: false,
  6: false
});
const isReady = computed(() => {
  return Object.values(readyMap.value).every((item) => item);
});
const labels = ref([]);

const chartParams = computed(() => {
  return {
    startTime: startTime.value,
    endTime: endTime.value,
    //组装 labels 包含 地域、渠道、左侧选中的label
    labels: [areaLabel.value].concat(labels.value || []),
    specificDescription: params.value.specificDescription
  };
});

const pageListParams = computed(() => {
  let p = {
    startTime: startTime.value,
    endTime: endTime.value,
    key: params.value.key,
    //组装 labels 包含 地域、渠道、左侧选中的label
    //把地域 渠道 和 普通 label 分开 questions组件 可以修改 普通label
    areaLabel: areaLabel.value,
    labels: labels.value || [],
    specificDescription: params.value.specificDescription
  };
  if (province.value) {
    p.province = province.value;
  }
  return p;
});

const handleTimeChange = (value) => {
  emit("changeTime", value);
};

const handleAreaChange = (node, parentNode) => {
  areaLabel.value = {
    code: node.code,
    id: node.id,
    value: node.value
  };
  province.value = parentNode.name;
};

const handleLabelChange = (selected) => {
  labels.value = selected.map((item) => {
    return {
      code: item.code,
      value: item.value
    };
  });
};

const getArea = () => {
  return areaLabel.value;
};

const getReportTitle = () => {
  return {
    title: `${areaLabel.value.value || area_default().value}${
      params.value.key
    }诉求分析报告`,
    subtitle: `${
      startTime.value ? startTime.value : defaultTimeRange().startTime
    }至${endTime.value ? endTime.value : defaultTimeRange().endTime}`
  };
};

const getParams = () => {
  return pageListParams.value;
};

const getListData = () => {
  let questions = questionsRef.value.getSelectedData();
  let dxals = dxalRef.value.getSelectedData();
  let suggestions = suggestionRef.value.getSelectedData();
  return {
    questions,
    dxals,
    suggestions
  };
};

const getData = (includeImage = true) => {
  const currentActive = active.value;
  // let questions = questionsRef.value.getSelectedData();
  // let events = dxalRef.value.getSelectedData();
  //必须在tab0才可以取到chart的数据
  active.value = 0;
  return new Promise((resolve, _reject) => {
    nextTick(async () => {
      const charts = await chartsRef.value.getData(includeImage);
      resolve({ charts });
      active.value = currentActive;
    });
  });
};

const getAllData = () => {
  const currentActive = active.value;
  // let questions = questionsRef.value.getSelectedData();
  // let events = dxalRef.value.getSelectedData();
  //必须在tab0才可以取到chart的数据
  active.value = 0;
  return new Promise((resolve, _reject) => {
    nextTick(async () => {
      const charts = await chartsRef.value.getAllData();
      resolve({ charts });
      active.value = currentActive;
    });
  });
};

const getSelectedChartKeys = () => {
  return chartsRef.value.getSelectedChartKeys();
};

const getTime = () => {
  return {
    startTime: startTime.value,
    endTime: endTime.value
  };
};

const getLabels = () => {
  return pageListParams.value.labels;
};

const setTime = (params) => {
  startTime.value = params.startTime;
  endTime.value = params.endTime;
};

const setSelectedChartKeys = (keyMap) => {
  return chartsRef.value.setSelectedChartKeys(keyMap);
};

const handleReady = (type) => {
  readyMap.value[type] = true;
  if (isReady.value) {
    nextTick(() => {
      emit("request-ready");
    });
  }
};

const handleUnready = (type) => {
  readyMap.value[type] = false;
  emit("request-unready");
};

watch(
  () => params.value,
  () => {
    areaCode.value = params.value.area.id;
    areaLabel.value = params.value.area;
  },
  {
    deep: true,
    immediate: true
  }
);

defineExpose({
  getReportTitle,
  getListData,
  getData,
  getAllData,
  getTime,
  getLabels,
  getArea,
  getParams,
  getSelectedChartKeys,
  setTime,
  setSelectedChartKeys
});
</script>

<style lang="scss" scoped>
.zlk {
  height: 100%;
  .result {
    height: 56px;
    padding: 10px 10px 20px 10px;
    text-align: center;
    font-size: 20px;
    color: #3374eb;
    display: flex;
    align-items: center;
    justify-content: center;
    img {
      height: 26px;
      width: 26px;
      margin-right: 5px;
    }
  }
  .top {
    width: 100%;
    position: relative;
    .title {
      height: 40px;
      line-height: 36px;
      font-size: 20px;
      position: absolute;
      top: 0;
      left: 0;
      z-index: 1;
    }
    .search {
      height: 40px;
      line-height: 40px;
      position: absolute;
      top: 0;
      right: 0;
      z-index: 1;
      :deep(.search-item) {
        margin-left: 8px;
      }
    }
  }
  .content {
    height: calc(100% - 56px);
    width: 100%;
    display: flex;
    flex-direction: column;
    .tabs {
      flex: 1;
      overflow: hidden;
      .zlk-tabs {
        :deep(.el-tabs__header) {
          padding-right: 480px;
          margin: 0;
          .el-tabs__nav-prev,
          .el-tabs__nav-next {
            .el-icon {
              display: none;
            }
            &:hover {
              opacity: 0.8;
            }
          }
          .el-tabs__nav-prev {
            &:after {
              content: "";
              display: inline-block;
              width: 0;
              height: 0;
              border-top: 6px solid transparent;
              border-right: 8px solid #3374eb;
              border-left: 6px solid transparent;
              border-bottom: 6px solid transparent;
              margin-right: 6px;
            }
          }
          .el-tabs__nav-next {
            &:after {
              content: "";
              display: inline-block;
              width: 0;
              height: 0;
              border-top: 6px solid transparent;
              border-left: 8px solid #3374eb;
              border-right: 6px solid transparent;
              border-bottom: 6px solid transparent;
              margin-left: 6px;
            }
          }
        }
        :deep(.el-tabs__active-bar) {
          display: none;
        }
        :deep(.el-tabs__content) {
          background-color: #fff;
        }
        :deep(.el-tabs__item) {
          padding: 0;
          background: #fff;
          font-size: 16px;
          border-top-left-radius: 8px;
          border-top-right-radius: 8px;
          width: 110px;
          margin-right: 8px;
          &.is-active {
            background: linear-gradient(270deg, #58beff, #8090ff);
            color: #fff;
          }
        }
      }
    }
  }
}
</style>

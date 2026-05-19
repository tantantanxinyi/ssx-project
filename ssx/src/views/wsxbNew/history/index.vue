<template>
  <app-container
    useActBeforeComplaintMenu
    :use-channel="false"
    use-back
    back-home
    :title="['未诉先办', '根据历史诉求研判']"
  >
    <template #left></template>
    <div
      class="history-container flex flex-col overflow-hidden"
      v-if="!loading"
    >
      <div
        class="history-container-top flex items-center justify-between pb-[20px]"
      >
        <div class="history-container-top-left w-[50%]">
          <app-hot-search
            width="100%"
            :use-history="false"
            :use-icon="false"
            button-text="查询"
            placeholder="请输入关键词"
            @search="handleSearch"
          />
        </div>
        <div class="history-container-top-right">
          <app-time-popover
            class="search-item"
            v-model:startTime="startTime"
            v-model:endTime="endTime"
            :default-time="defaultTime"
            @change="handleTimeChange"
          />
          <app-area-popover
            class="search-item"
            v-model="areaCode"
            @change="handleAreaChange"
          />
          <app-label-popover
            class="search-item"
            :default-checked-keys="defaultCheckedKeys"
            @change="handleLabelChange"
          />
        </div>
      </div>
      <div
        class="history-container-core flex-1 relative flex-shrink-0 overflow-hidden"
      >
        <div
          class="arrow arrow-left shadow-md"
          @click="handleArrowClick(-1)"
          :class="{ disabled: previousButtonDisabled }"
        >
          <el-icon style="font-size: 24px"><ArrowLeft /></el-icon>
        </div>
        <div
          class="arrow arrow-right shadow-md"
          @click="handleArrowClick(1)"
          :class="{ disabled: nextButtonDisabled }"
        >
          <el-icon style="font-size: 24px"><ArrowRight /></el-icon>
        </div>
        <div
          class="w-full h-full track flex flex-nowrap overflow-hidden"
          ref="trackRef"
        >
          <div class="bg-white h-full history-panel">
            <Panel
              :sub-key="subKey"
              :start-time="newStartTime"
              :end-time="newEndTime"
              :labels="labels"
              :type="3"
            />
          </div>
          <div class="bg-white h-full history-panel" ref="panelRef">
            <Panel
              :sub-key="subKey"
              :start-time="newStartTime"
              :end-time="newEndTime"
              :labels="labels"
              :type="0"
            />
          </div>
          <div class="bg-white h-full history-panel">
            <Panel
              :sub-key="subKey"
              :start-time="newStartTime"
              :end-time="newEndTime"
              :labels="labels"
              :type="1"
            />
          </div>
          <!-- <div class="bg-white h-full history-panel" v-if="showDetail">
            <Panel
              :sub-key="subKey"
              :start-time="startTime"
              :end-time="endTime"
              :labels="labels"
              :type="2"
              :area="detailArea"
              @hideDetail="handleHideDetail"
            />
          </div> -->
          <div class="bg-white h-full history-panel">
            <Panel
              :sub-key="subKey"
              :start-time="newStartTime"
              :end-time="newEndTime"
              :labels="labels"
              :type="4"
            />
          </div>
          <div class="bg-white h-full history-panel">
            <Panel
              :sub-key="subKey"
              :start-time="newStartTime"
              :end-time="newEndTime"
              :labels="labels"
              :type="5"
            />
          </div>
        </div>
      </div>
    </div>
    <app-loading v-else height="100%"></app-loading>
  </app-container>
</template>

<script setup>
defineOptions({
  name: "WsxbHistory"
});
import {
  ref,
  nextTick,
  computed,
  onMounted,
  onActivated,
  onUnmounted
} from "vue";
import { area_default } from "@/utils/common";
import { ArrowLeft, ArrowRight } from "@element-plus/icons-vue";
import Panel from "./panel.vue";
import { saveTracking, moduleList } from "@/utils";
import { getHotDemandTimeInterval } from "@/api/wsxb";
import { defaultTimeRange } from "@/hooks/useDate";

const subKey = ref("");
const startTime = ref("");
const endTime = ref("");
const intervalStart = ref("");
const intervalEnd = ref("");

const areaCode = ref(area_default(true).id);
const areaLabel = ref([area_default(true)]);
const defaultCheckedKeys = ref([]);
const allLabels = ref([]);

const trackRef = ref();
const panelRef = ref();
const loading = ref(true);
const defaultTime = ref([
  defaultTimeRange().startTime,
  defaultTimeRange().endTime
]);

//const showDetail = ref(false);
//const detailArea = ref({});

const previousButtonDisabled = ref(true);
const nextButtonDisabled = ref(false);

const currentScrollLeft = ref(0);

const newStartTime = computed(() => {
  return startTime.value || intervalStart.value;
});
const newEndTime = computed(() => {
  return endTime.value || intervalEnd.value;
});

const labels = computed(() => {
  return [...areaLabel.value, ...allLabels.value];
});

const handleSearch = (val) => {
  subKey.value = val;
};

const handleAreaChange = (
  _node,
  _parentNode,
  _parentData,
  _fullFormatValue,
  fullFormatValueLabels
) => {
  //如果是省级下的市，要带上省
  areaLabel.value = fullFormatValueLabels;
};

const handleLabelChange = (val) => {
  allLabels.value = val.map(({ code, value }) => {
    return {
      code,
      value
    };
  });
};

const handleTimeChange = (val) => {
  startTime.value = val.startTime;
  endTime.value = val.endTime;
};

const handleArrowClick = async (val) => {
  await nextTick();
  const windowWidth = window.innerWidth;
  const margin = windowWidth >= 1600 ? 20 : 0;
  const panelWidth = panelRef.value.offsetWidth + margin;
  const scrollWidth = trackRef.value.scrollWidth;
  let currentPanelNum = 1;
  if (windowWidth >= 1600 && windowWidth < 1920) {
    currentPanelNum = 2;
  } else if (windowWidth >= 1920) {
    currentPanelNum = 3;
  }
  let scrollLeft = trackRef.value.scrollLeft;

  if (val === -1) {
    scrollLeft = Math.max(0, scrollLeft - panelWidth);
  } else {
    scrollLeft = Math.min(
      scrollWidth - panelWidth * currentPanelNum,
      scrollLeft + panelWidth
    );
  }
  if (scrollLeft === 0) {
    previousButtonDisabled.value = true;
    nextButtonDisabled.value = false;
  } else if (scrollLeft === scrollWidth - panelWidth * currentPanelNum) {
    nextButtonDisabled.value = true;
    previousButtonDisabled.value = false;
  } else {
    previousButtonDisabled.value = false;
    nextButtonDisabled.value = false;
  }
  currentScrollLeft.value = scrollLeft;
  trackRef.value.scrollTo({
    left: scrollLeft,
    behavior: "smooth"
  });
};

// const handleShowDetail = (row) => {
//   detailArea.value = {
//     code: row.areaCode,
//     value: row.hotQuestion
//   };
//   showDetail.value = true;
// };

// const handleHideDetail = () => {
//   showDetail.value = false;
//   detailArea.value = {};
// };

const resize = () => {
  trackRef.value.scrollLeft = 0;
  previousButtonDisabled.value = true;
  nextButtonDisabled.value = false;
};

const getTimeInterval = async () => {
  const { data } = await getHotDemandTimeInterval();
  intervalStart.value = data.startTime;
  intervalEnd.value = data.endTime;
  defaultTime.value = [data.startTime, data.endTime];
  startTime.value = data.startTime;
  endTime.value = data.endTime;
  nextTick(() => {
    loading.value = false;
  });
};

onMounted(async () => {
  await getTimeInterval();
  currentScrollLeft.value = 0;
  saveTracking(moduleList.wsxb.asq.self);
  window.addEventListener("resize", resize);
});
onUnmounted(() => {
  window.removeEventListener("resize", resize);
});

onActivated(() => {
  trackRef.value.scrollLeft = currentScrollLeft.value;
});
</script>

<style lang="scss" scoped>
.history-container {
  width: 100%;
  height: 100%;
  &-top-right {
    :deep(.search-item) {
      margin-left: 10px;
    }
  }
  &-core {
    .track {
      position: relative;
      .history-panel {
        margin-right: 20px;
        flex-shrink: 0;
        border-radius: 20px;
        overflow-y: auto;
        &:last-child {
          margin-right: 0;
        }
      }
    }
    .arrow {
      width: 50px;
      height: 50px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      position: absolute;
      z-index: 100;
      cursor: pointer;
      top: 50%;
      transform: translateY(-50%);
      background-color: rgb(51, 116, 235);
      color: #fff;
      opacity: 0.9;
      &.disabled {
        cursor: not-allowed;
        background-color: #ebedf0;
        color: #c0c4cc;
      }
      &:not(.disabled):hover {
        opacity: 1;
      }
      &-left {
        left: 5px;
      }
      &-right {
        right: 5px;
      }
    }
  }
}

@media screen and (min-width: 1920px) {
  .history-panel {
    width: calc(33.33% - 40px / 3);
  }
}

@media screen and (min-width: 1600px) and (max-width: 1919px) {
  .history-panel {
    width: calc(50% - 10px);
  }
}

@media screen and (max-width: 1599px) {
  .history-panel {
    width: 100%;
    margin-right: 0 !important;
  }
}
</style>

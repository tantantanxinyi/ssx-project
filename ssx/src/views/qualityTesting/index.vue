<template>
  <app-container
    :use-channel="false"
    :use-collapse="false"
    use-blockage-analysisMenu
    use-back
    back-home
    :title="['深度挖掘', '智能质检']"
  >
    <template #left></template>
    <template #right v-if="active === 0">
      <app-right-panel>
        <AnalysisList @detail="handleReportDetail" ref="rightRef" />
      </app-right-panel>
    </template>
    <div class="quality-testing">
      <div class="search-right" v-show="!reportVisible">
        <app-time-popover
          class="search-right-item"
          v-model:startTime="startTime"
          v-model:endTime="endTime"
        />
        <app-area-format-popover
          class="search-right-item"
          v-model="area"
          @change="handleAreaChange"
        />
        <el-dropdown
          v-show="active === 0"
          placement="bottom"
          trigger="click"
          @command="handleCommand"
        >
          <el-button
            type="primary"
            class="report-button"
            plain
            :disabled="empty"
          >
            <el-icon style="margin-right: 4px">
              <Document />
            </el-icon>
            生成报告
          </el-button>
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

      <app-tabs v-model="active" v-show="!reportVisible">
        <app-tab-pane label="违规数据概览" :name="0">
          <Overview
            :params="params"
            :optionsMap="optionsMap"
            ref="oveviewRef"
            v-if="requestedMap['0']"
            :areaId="areaId"
            @requested="handleRequested"
            @getSeatNumber="handleSeatNumber"
            @getDrillArea="handleDrillArea"
          />
        </app-tab-pane>
        <!-- <app-tab-pane label="坐席违规情况" :name="1">
          <SeatList
            :params="params"
            :optionsMap="optionsMap"
            :seatNumber="seatNumber"
            v-if="requestedMap['1']"
          />
        </app-tab-pane> -->
        <app-tab-pane label="违规会话列表" :name="2">
          <SessionList
            :params="params"
            :optionsMap="optionsMap"
            v-if="requestedMap['2']"
          />
        </app-tab-pane>
      </app-tabs>
      <div class="report-container" v-if="reportVisible">
        <Report
          :html="reportHtml"
          :params="params"
          :area="area"
          :type="type"
          @back="handleReportBack"
          @save="handleReportSave"
        />
      </div>
    </div>
  </app-container>
</template>
<script setup>
import { computed, onMounted, ref, watch, nextTick } from "vue";
import { defaultTimeRange } from "@/hooks/useDate";
import { reportTypeZnzj, largeModelOptions } from "@/utils/common";
import SessionList from "./sessionList.vue";
import Overview from "./overview.vue";
import Report from "./report.vue";
import { znzjLabelTreeApi } from "@/api/znzj";
import { saveReport } from "@/api/rhfx";
import AnalysisList from "./analysisList.vue";
// import SeatList from "./seatList.vue";
import { ElMessage } from "element-plus";
import { convertToNewArea } from "@/hooks/useArea";
import { area_default } from "@/utils/common";
import { saveTracking, moduleList } from "@/utils";
import { useRouter } from "vue-router";
import { aesEncrypt } from "@/utils/safety";
import { checkReportLimit } from "@/api/rdbz";
defineOptions({
  name: "QualityTesting"
});
const router = useRouter();
const area = ref(convertToNewArea([area_default()]));
const startTime = ref(defaultTimeRange().startTime);
const endTime = ref(defaultTimeRange().endTime);
const reportVisible = ref(false);
const oveviewRef = ref();
const areaId = ref(area_default().id);
const optionsMap = ref({
  demand_source_channel: {
    list: [],
    isMulti: false
  }, //诉求来源渠道
  business_item_first: {
    list: [],
    isMulti: false
  }, //业务事项
  tax_type_second: {
    list: [],
    isMulti: false
  }, //税费种
  negative_case_name: {
    list: [],
    isMulti: false
  }, //负面案例
  manual_review_status: {
    list: [],
    isMulti: false
  } //人工审核状态
});

const requestedMap = ref({
  0: false,
  1: false,
  2: false
});

//const reportTitle = ref("负面案例分析报告");
const reportId = ref("");
const rightRef = ref();
const reportHtml = ref("");
const empty = ref(false);

const type = ref(0);

const active = ref(-1);
const isSeatNumberTriggered = ref(false);

const params = computed(() => {
  return {
    startTime: startTime.value,
    endTime: endTime.value,
    areaLabels: area.value
  };
});

const handleRequested = (data) => {
  empty.value = !data.length;
};

// const subTitle = computed(() => {
//   return `${params.value.startTime}至${params.value.endTime}`;
// });

const handleDrillArea = (areas) => {
  area.value = areas;
};

const handleAreaChange = (_a, item) => {
  areaId.value = item.id;
};

const handleCommand = (index) => {
  type.value = index;
  showReport();
};

const init = () => {
  znzjLabelTreeApi().then(({ data }) => {
    let map = {};
    data.forEach((item) => {
      const { code, isMulti } = item;
      const list = (item.children || []).map((cd) => {
        return {
          value: cd.value,
          label: cd.value
        };
      });
      map[code] = {
        isMulti: isMulti === 1,
        list
      };
    });
    optionsMap.value = map;
    active.value = 0;
  });
};

const showReport = async () => {
  await checkReportLimit();
  reportVisible.value = true;
};

const handleSeatNumber = (val) => {
  // active.value = 1;
  // seatNumber.value = val;
  // isSeatNumberTriggered.value = true;
  const data = aesEncrypt(
    JSON.stringify({
      seatNumber: val,
      params: params.value
    })
  );
  router.push({
    name: "SeatList",
    query: {
      data: data
    }
  });
};

const handleReportBack = () => {
  reportId.value = "";
  reportHtml.value = "";
  reportVisible.value = false;
};

const handleReportSave = (title, { html, isEdit, base64 }) => {
  let params = {
    id: reportId.value || "",
    status: isEdit ? "2" : "1",
    bgTitle: title,
    report: html,
    pdfbase64str: base64,
    businesstype: reportTypeZnzj
  };
  saveReport(params).then((res) => {
    reportId.value = res.data;
    rightRef.value.refresh();
    ElMessage.success("保存入库成功");
  });
};

const handleReportDetail = (item) => {
  const { id, bgTitle, report } = item;
  reportId.value = id;
  //reportTitle.value = bgTitle;
  reportHtml.value = report;
  reportVisible.value = true;
};

//当切换到对应的tab后才 初始化tab的内容
watch(
  () => active.value,
  (val) => {
    if (val === -1) {
      return;
    }
    if (val === 1 && isSeatNumberTriggered.value) {
      requestedMap.value[val] = false;
      nextTick(() => {
        requestedMap.value[val] = true;
      });
      isSeatNumberTriggered.value = false;
    } else if (!requestedMap.value[val]) {
      requestedMap.value[val] = true;
      if (val === 0) {
        saveTracking(moduleList.srfx.fmal.wgsjgl);
      } else if (val === 1) {
        saveTracking(moduleList.srfx.fmal.zxwgqk);
      } else {
        saveTracking(moduleList.srfx.fmal.wghhlb);
      }
    }
  },
  {
    immediate: true
  }
);

watch(
  () => params.value,
  () => {
    //如果全局参数变化，清除其他tab的缓存
    Object.keys(requestedMap.value).forEach((key) => {
      if (key.toString() !== active.value.toString()) {
        requestedMap.value[key] = false;
      }
    });
  },
  {
    deep: true
  }
);

onMounted(() => {
  init();
});
</script>

<style lang="scss" scoped>
.quality-testing {
  width: 100%;
  height: 100%;
  position: relative;
}
.report-container {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 999;
  width: 100%;
  height: 100%;
}
.search-right {
  position: absolute;
  right: 0;
  top: 0;
  height: 40px;
  display: flex;
  align-items: center;
  z-index: 1;
  :deep(.search-right-item) {
    margin-right: 20px;
  }
  .report-button {
    .report-icon {
      display: inline-block;
      width: 14px;
      height: 14px;
      background: url("@/assets/images/report.png") no-repeat center;
      background-size: 100%;
    }
    &:hover {
      .report-icon {
        background: url("@/assets/images/report_hover.png") no-repeat center;
        background-size: 100%;
      }
    }
  }
}
</style>

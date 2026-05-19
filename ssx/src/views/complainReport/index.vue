<template>
  <app-container
    :useChannel="false"
    use-blockage-analysisMenu
    use-back
    back-home
    :title="['深度挖掘', '投诉举报']"
  >
    <template #left> </template>

    <template #right>
      <app-right-panel :aiBackground="false">
        <complainRightContent :params="params"></complainRightContent>
      </app-right-panel>
    </template>

    <main class="h-full">
      <section class="flex justify-between">
        <div class="flex items-center">
          <app-time-range v-model:timeRange="timeRange" time-range-type="" />
          <app-area-popover
            class="ml-4"
            v-model="areaCode"
            @change="handleAreaChange"
          />
        </div>
        <el-button
          type="primary"
          class="options-button"
          size="large"
          :icon="Search"
          @click="handleCustomQuery"
        >
          自定义查询
        </el-button>
      </section>

      <div class="scroll-content">
        <section>
          <app-chart-overview
            :data="types"
            v-model="selected"
            :total="total"
            :qs="qs"
            :types="types"
            :loading="overviewLoading"
            @select="handleSelected"
          />
        </section>

        <section class="mt-4">
          <Qs
            title="投诉趋势"
            x-key="name"
            y-key="countInt"
            :request-fn="trendChart"
            :params="params"
            :types="complainTypes"
            :color-map="complainColorMap"
            :request-convert="requestConvert"
            :request-any-way="true"
          />
        </section>

        <section class="mt-4">
          <TsqdChart :params="params"></TsqdChart>
        </section>

        <section>
          <section class="mt-4 table-panels">
            <app-panel
              title="区域TOP5"
              :empty="!areaTop5Data.length"
              :loading="areaLoading"
            >
              <app-table ref="tableRef" :table-data="areaTop5Data">
                <app-table-column
                  label="排名"
                  type="index"
                  :width="80"
                  align="center"
                />
                <app-table-column prop="name" label="地域">
                  <template #default="scope">
                    <span v-if="scope.row.name === '未知'">{{
                      scope.row.name
                    }}</span>
                    <span
                      v-else
                      class="text-primary cursor-pointer"
                      @click="handleRowClickByArea(scope.row)"
                      >{{ scope.row.name }}</span
                    ></template
                  ></app-table-column
                >
                <app-table-column prop="count" label="投诉量" :width="180">
                  <template #default="scope">
                    <app-row-count
                      :max-count="maxQyCount"
                      :count="scope.row.count"
                      :color="scope.row.color"
                    />
                  </template>
                </app-table-column>
                <!-- <app-table-column prop="bjl" label="满意率" :width="120">
                  <template #default="scope">
                    <app-circle-count :percentage="scope.row.bjl" />
                  </template>
                </app-table-column> -->
              </app-table>
            </app-panel>

            <app-panel
              title="部门条线TOP5"
              :empty="!departmentTop5Data.length"
              :loading="departmentLoading"
            >
              <app-table :table-data="departmentTop5Data">
                <app-table-column
                  label="排名"
                  type="index"
                  :width="80"
                  align="center"
                />
                <app-table-column prop="name" label="部门条线">
                  <template #default="scope"
                    ><span
                      class="text-primary cursor-pointer"
                      @click="handleRowClickByBmtx(scope.row)"
                      >{{ scope.row.name }}</span
                    ></template
                  >
                </app-table-column>
                <app-table-column prop="count" label="投诉量" :width="180">
                  <template #default="scope">
                    <app-row-count
                      :max-count="maxBmtxCount"
                      :count="scope.row.count"
                      :color="scope.row.color"
                    />
                  </template>
                </app-table-column>
                <!-- <app-table-column prop="bjl" label="满意率" :width="120">
                  <template #default="scope">
                    <app-circle-count :percentage="scope.row.bjl" />
                  </template>
                </app-table-column> -->
              </app-table>
            </app-panel>
          </section>
        </section>
      </div>
    </main>
    <CustomQueryDialog ref="dialogRef" @submit="handleDialogSubmit" />
  </app-container>
</template>

<script setup>
import { ref, computed, watch, onMounted } from "vue";
import { Search } from "@element-plus/icons-vue";
import TsqdChart from "./tsqdChart.vue";
import complainRightContent from "./complainRightContent.vue";
import ybwfIcon from "@/assets/images/jbsj/ybwf.png";
import qwjbIcon from "@/assets/images/jbsj/qwjb.png";
import fwzxIcon from "@/assets/images/jbsj/fwzx.png";
import fwyxIcon from "@/assets/images/jbsj/fwyx.png";
import qtqhqyIcon from "@/assets/images/jbsj/qtqhqy.png";
import CustomQueryDialog from "./customQueryDialog.vue";
import Qs from "@/views/components/qs.vue";
import {
  complainTypes,
  complainColorMap,
  area_default,
  area_all_default,
  getParentArea,
  getAreaAllDefault
} from "@/utils/common";
import {
  areaTop5,
  departmentTop5,
  dataPreview,
  dataPreviewTotal,
  trendChart
} from "@/api/tssj";
import { bmtxCode } from "@/utils/common";
import moment from "moment";
import { useRouter } from "vue-router";
import { aesEncrypt } from "@/utils/safety.js";
import { isNegative, getTypeByName } from "@/utils/number.js";
import { saveTracking, moduleList } from "@/utils";
import { useDate } from "@/hooks/useDate";
import { labelTree } from "@/api/yjjy";
import { cloneDeep } from "lodash";
import { defaultTimeRange } from "@/hooks/useDate";

const { currentYear } = useDate();
defineOptions({
  name: "ComplainReport"
});
const router = useRouter();

const timeRange = ref([
  defaultTimeRange().startTime,
  defaultTimeRange().endTime
]);

const areaCode = ref(area_default().id);
const area = ref(area_all_default());
const parentArea = ref(getParentArea(area_default()));

const areaTop5Data = ref([]);
const departmentTop5Data = ref([]);

const dialogRef = ref();
const overviewLoading = ref(false);
const areaLoading = ref(false);
const departmentLoading = ref(false);
const top5Color = ["#F7413D", "#FF9249", "#28C8B2", "#3374EB"];

let iconArray = [fwyxIcon, fwzxIcon, qtqhqyIcon, ybwfIcon, qwjbIcon];

const types = ref([
  {
    title: "服务言行",
    qs: "0%",
    icon: iconArray[0],
    qsType: "0",
    count: 0,
    percentage: 0
  },
  {
    title: "服务质效",
    qs: "0%",
    icon: iconArray[1],
    qsType: "0",
    count: 0,
    percentage: 0
  },
  {
    title: "其他侵害权益",
    qs: "0%",
    icon: iconArray[2],
    qsType: "0",
    count: 0,
    percentage: 0
  },
  {
    title: "一般违法",
    qs: "0%",
    icon: iconArray[3],
    qsType: "0",
    count: 0,
    percentage: 0
  },
  {
    title: "轻微举报",
    qs: "0%",
    icon: iconArray[4],
    qsType: "0",
    count: 0,
    percentage: 0
  }
]);
const qs = ref("");
const total = ref(0);
const bussinessLines = ref([]);
const selected = ref([]);

const params = ref({
  startTime: "",
  endTime: "",
  labels: []
});

const maxQyCount = computed(() => {
  return Math.max(...areaTop5Data.value.map((item) => item.count));
});

const maxBmtxCount = computed(() => {
  return Math.max(...departmentTop5Data.value.map((item) => item.count));
});

const getLabels = () => {
  let labels = [];
  if (selected.value.length) {
    selected.value.forEach((item) => {
      labels.push({
        code: "issue_type",
        value: item
      });
    });
  }
  return labels;
};

const handleAreaChange = (
  node,
  _parentNode,
  _parentData,
  _fullFormatValue,
  fullFormatValueLabels
) => {
  if (node.children && node.children.length) {
    parentArea.value = node.value;
  } else {
    parentArea.value = node.pvalue || "全国";
  }
  area.value = fullFormatValueLabels;
  getDataPreview();
};

const setParams = () => {
  const labels = getLabels();
  params.value = {
    startTime: timeParams.value.startTime,
    endTime: timeParams.value.endTime,
    labels: [...labels, ...area.value]
  };
};

const timeParams = computed(() => {
  return {
    startTime: moment(timeRange.value[0]).format("YYYY-MM-DD"),
    endTime: moment(timeRange.value[1]).format("YYYY-MM-DD")
  };
});

const handleRowClickByBmtx = (row) => {
  if (!bussinessLines.value.length) {
    ElMessage.error("获取部门条线失败");
    return;
  }
  const item = bussinessLines.value.find((item) => item.value === row.name);
  const queryParams = cloneDeep(params.value);
  const labels = [];
  if (item) {
    const lines = {
      code: item.code,
      value: item.value
    };
    labels.push(lines);
  }
  queryParams.labels = [...labels, ...getLabels(), ...area.value];
  handleDialogSubmit(queryParams);
};

const handleRowClickByArea = (row) => {
  const rowArea = {
    id: row.areaCode,
    value: row.name
  };
  const allArea = getAreaAllDefault(rowArea);
  const queryParams = cloneDeep(params.value);
  queryParams.labels = [...allArea, ...getLabels()];
  handleDialogSubmit(queryParams);
};

const getDataPreview = () => {
  if (!timeParams.value.startTime || !timeParams.value.endTime) {
    return;
  }
  overviewLoading.value = true;
  dataPreview({
    ...timeParams.value,
    labels: area.value
  }).then((res) => {
    let slted = [];
    types.value = [
      {
        title: "服务言行",
        qs: "0%",
        icon: iconArray[0],
        qsType: "0",
        count: 0,
        percentage: 0
      },
      {
        title: "服务质效",
        qs: "0%",
        icon: iconArray[1],
        qsType: "0",
        count: 0,
        percentage: 0
      },
      {
        title: "其他侵害权益",
        qs: "0%",
        icon: iconArray[2],
        qsType: "0",
        count: 0,
        percentage: 0
      },
      {
        title: "一般违法",
        qs: "0%",
        icon: iconArray[3],
        qsType: "0",
        count: 0,
        percentage: 0
      },
      {
        title: "轻微举报",
        qs: "0%",
        icon: iconArray[4],
        qsType: "0",
        count: 0,
        percentage: 0
      }
    ];
    selected.value = [];
    if (res.data && res.data.length) {
      res.data.forEach((item) => {
        let changeRateIndex = item.countRingValue.indexOf("-");
        let qsfh = changeRateIndex > -1 ? "" : "+";
        let qsType = changeRateIndex > -1 ? "-1" : "1";
        let qs = `${qsfh}${item.countRingValue}`;
        let name = item.name;
        let type = getTypeByName(types.value, name);
        if (type) {
          type.qs = qs;
          type.qsType = qsType;
          type.count = item.countInt;
          type.percentage = Number(
            item.solveRatio && item.solveRatio.replace(/[\+\-\%]/g, "")
          );
          slted.push(item.name);
        }
      });
      selected.value = slted;
    }
    overviewLoading.value = false;
  });
};

const requestConvert = (data) => {
  let res = {};
  data.forEach((item) => {
    res[item.name] = item.subList;
  });
  return res;
};

const getDataPreviewTotal = () => {
  if (!params.value.labels || !params.value.labels.length) {
    qs.value = "";
    total.value = 0;
    return;
  }
  dataPreviewTotal(params.value).then((res) => {
    let data = res.data;
    if (data) {
      let negative = isNegative(data.countRingValue);
      qs.value = negative ? data.countRingValue : "+" + data.countRingValue;
      total.value = data.countInt;
    } else {
      qs.value = "";
      total.value = 0;
    }
  });
};

const handleCustomQuery = () => {
  dialogRef.value.open({
    startTime: moment(timeRange.value[0]).format("YYYY-MM-DD"),
    endTime: moment(timeRange.value[1]).format("YYYY-MM-DD")
  });
};

const handleSelected = (item) => {
  let index = selected.value.indexOf(item.title);
  if (index < 0) {
    selected.value.push(item.title);
  } else {
    selected.value.splice(index, 1);
  }
};

const getAreaTop5 = () => {
  if (!params.value.labels || !params.value.labels.length) {
    areaTop5Data.value = [];
    return;
  }
  areaLoading.value = true;
  areaTop5({
    ...params.value,
    parentArea: parentArea.value
  }).then((res) => {
    if (res.data && res.data.length) {
      areaTop5Data.value = res.data.map((item, index) => {
        return {
          name: item.name,
          bjl: Number(
            item.satisfactionRatio && item.satisfactionRatio.replace(/\%/, "")
          ),
          count: item.countInt || 0,
          color: top5Color[index] || top5Color[3],
          areaCode: item.areaCode
        };
      });
    } else {
      areaTop5Data.value = [];
    }
    areaLoading.value = false;
  });
};

const getDepartmentTop5 = () => {
  if (!params.value.labels || !params.value.labels.length) {
    departmentTop5Data.value = [];
    return;
  }
  departmentLoading.value = true;
  departmentTop5(params.value).then((res) => {
    if (res.data && res.data.length) {
      departmentTop5Data.value = res.data.map((item, index) => {
        return {
          name: item.name,
          bjl: Number(
            item.satisfactionRatio && item.satisfactionRatio.replace(/\%/, "")
          ),
          count: item.countInt,
          color: top5Color[index] || top5Color[3]
        };
      });
    } else {
      departmentTop5Data.value = [];
    }
    departmentLoading.value = false;
  });
};

const handleDialogSubmit = (params) => {
  saveTracking(moduleList.srfx.tsjb.zdycx);
  router.push(`/complainReportMain?data=${aesEncrypt(JSON.stringify(params))}`);
};

const getOtherData = () => {
  getDataPreviewTotal();
  getAreaTop5();
  getDepartmentTop5();
};

watch(
  () => timeRange.value,
  (val) => {
    if (val.length) {
      getDataPreview();
    }
  },
  { immediate: true }
);

watch(
  () => selected.value,
  () => {
    setParams();
    getOtherData();
  },
  { deep: true }
);

onMounted(() => {
  saveTracking(moduleList.srfx.tsjb.sjgl);
  labelTree().then((res) => {
    const data = res.data;
    bussinessLines.value =
      data.find((item) => item.code === bmtxCode)?.children || [];
  });
});
</script>

<style lang="scss" scoped>
.options {
  display: flex;
  margin-bottom: 32px;

  &-button {
    border-radius: 10px;
    :deep(.el-icon) {
      font-size: 20px;
    }
  }
}

.scroll-content {
  height: calc(100% - 56px);
  overflow-y: auto;
  overflow-x: hidden;
  margin-top: 16px;
}

:deep(.download-btn) {
  .el-button {
    --el-button-hover-link-text-color: var(--el-color-primary);
    &.el-button--primary:focus {
      background-color: transparent !important;
    }
  }
  .el-icon {
    font-size: 16px;
  }
}

:deep(.bh-text) {
  display: flex;
  align-items: center;
  justify-content: center;
  img {
    width: 16px;
    margin-left: 8px;
  }
}

.table-panels {
  display: flex;
  overflow: hidden;
  width: 100%;
  .app-panel {
    width: calc(50% - 10px);
    &:first-child {
      margin-right: 20px;
    }
  }
}

@media screen and (min-width: 1600px) and (max-width: 1700px) {
  .table-panels {
    flex-wrap: wrap;
    .app-panel {
      width: 100%;
      &:first-child {
        margin-right: 0;
      }
      &:last-child {
        margin-top: 20px;
      }
    }
  }
}
</style>

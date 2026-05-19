<template>
  <app-container-new
    use-back
    back-home
    :use-channel="false"
    :auto-collapse="false"
    :title="['深度挖掘', '意见建议']"
  >
    <template #right>
      <app-right-panel :aiBackground="false">
        <app-panel
          title="意见TOP10"
          class="h-full suggestions-table-wrap"
          :empty="!suggestionsTop10Data.length"
          :loading="suggestionLoading"
          loading-height="665px"
          empty-height="665px"
        >
          <template #top-right>
            <el-button
              size="small"
              link
              type="primary"
              :icon="Download"
              :disabled="
                !suggestionsTop10Data.length ||
                !hasMenuPerm(moduleList.srfx.yjjy.download)
              "
              @click="handleDownload"
              >下载全部明细数据</el-button
            >
          </template>
          <app-flat-table
            :data="suggestionsTop10Data"
            @row-click="handleRowClick"
          >
            <template v-slot:title="{ item }">
              <div
                :title="item.commonTitle"
                class="cursor-pointer hover:text-primary"
              >
                <span>{{ item.commonTitle }}</span>
              </div>
            </template>
            <template v-slot:count="{ item }">
              意见数：{{ item.yjs }}
            </template>
            <template v-slot:bh="{ item }">
              环比：<app-bhl :text="item.bh" />
            </template>
          </app-flat-table>
        </app-panel>
      </app-right-panel>
    </template>

    <main className="h-full">
      <section className="flex justify-between">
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
            v-model="selected"
            :data="types"
            :total="total"
            :qs="qs"
            :types="types"
            @select="handleSelected"
            :loading="overviewLoading"
          />
        </section>

        <section className="mt-4">
          <Qs
            title="意见趋势"
            x-key="date"
            y-key="suggestionCount"
            :request-fn="trendChart"
            :params="params"
            :types="suggestionTypes"
            :color-map="suggestionColorMap"
            :request-any-way="true"
          />
        </section>

        <section className="mt-4 table-panels">
          <app-panel
            title="区域TOP5"
            :empty="!areaTop5Data.length"
            :loading="areaLoading"
          >
            <app-table ref="tableRef1" :table-data="areaTop5Data">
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
                >
              </app-table-column>
              <app-table-column prop="yjs" label="意见数" :width="140">
                <template #default="scope">
                  <app-row-count
                    :max-count="maxQyCount"
                    :count="scope.row.yjs"
                    :color="scope.row.color"
                  />
                </template>
              </app-table-column>
              <app-table-column prop="bjl" label="办结率" :width="140">
                <template #default="scope">
                  <app-circle-count :percentage="scope.row.bjl" />
                </template>
              </app-table-column>
            </app-table>
          </app-panel>

          <app-panel
            title="部门条线TOP5"
            :empty="!departmentTop5Data.length"
            :loading="departmentLoading"
          >
            <app-table ref="tableRef2" :table-data="departmentTop5Data">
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
              <app-table-column prop="yjs" label="意见数" :width="140">
                <template #default="scope">
                  <app-row-count
                    :max-count="maxQyCount"
                    :count="scope.row.yjs"
                    :color="scope.row.color"
                  />
                </template>
              </app-table-column>
              <app-table-column prop="bjl" label="办结率" :width="140">
                <template #default="scope">
                  <app-circle-count :percentage="scope.row.bjl" />
                </template>
              </app-table-column>
            </app-table>
          </app-panel>
        </section>
      </div>
    </main>

    <customQueryDialog
      ref="dialogRef"
      @submit="handleDialogSubmit"
      @getData="handleGetData"
    />
  </app-container-new>
</template>

<script setup>
import { ref, computed, watch, onMounted } from "vue";
import { Search, Download } from "@element-plus/icons-vue";
import customQueryDialog from "./customQueryDialog.vue";
import sffwlIcon from "@/assets/images/sjgl/sffwl.png";
import qtlIcon from "@/assets/images/sjgl/qtl.png";
import xtjslIcon from "@/assets/images/sjgl/xtjsl.png";
import zcywlIcon from "@/assets/images/sjgl/zcywl.png";
import zglclIcon from "@/assets/images/sjgl/zglcl.png";
import Qs from "@/views/components/qs.vue";
import {
  dataPreview,
  dataPreviewTotal,
  areaTop5,
  departmentTop5,
  suggestionsTop10,
  downloadList,
  trendChart
} from "@/api/yjjy";
import { aesEncrypt } from "@/utils/safety.js";
import {
  suggestionTypes,
  suggestionColorMap,
  area_default,
  area_all_default,
  getParentArea,
  getAreaAllDefault
} from "@/utils/common";
import moment from "moment";
import { useRouter } from "vue-router";
import { isNegative, isZero, getTypeByName } from "@/utils/number.js";
import { cloneDeep } from "lodash";
import { saveTracking, moduleList } from "@/utils";
import { ElMessage } from "element-plus";
import { defaultTimeRange } from "@/hooks/useDate";
import { hasMenuPerm } from "@/utils/perm";
defineOptions({
  name: "OpinionSuggestionNew"
});

const router = useRouter();
const selected = ref([]);

const timeRange = ref([
  defaultTimeRange().startTime,
  defaultTimeRange().endTime
]);

const areaCode = ref(area_default().id);
const area = ref(area_all_default());
const parentArea = ref(getParentArea(area_default()));

const overviewLoading = ref(false);
const areaLoading = ref(false);
const departmentLoading = ref(false);
const suggestionLoading = ref(false);

const tableRef1 = ref();
const tableRef2 = ref();
const dialogRef = ref();

const areaTop5Data = ref([]);
const departmentTop5Data = ref([]);
const suggestionsTop10Data = ref([]);
const bussinessLines = ref([]);

let iconArray = [zcywlIcon, xtjslIcon, zglclIcon, sffwlIcon, qtlIcon];
const qs = ref("");
const total = ref(0);
const types = ref([
  {
    title: "政策业务类",
    qs: "0%",
    icon: iconArray[0],
    qsType: "0",
    count: 0,
    percentage: 0
  },
  {
    title: "系统技术类",
    qs: "0%",
    icon: iconArray[1],
    qsType: "0",
    count: 0,
    percentage: 0
  },
  {
    title: "征管流程类",
    qs: "0%",
    icon: iconArray[2],
    qsType: "0",
    count: 0,
    percentage: 0
  },
  {
    title: "税费服务类",
    qs: "0%",
    icon: iconArray[3],
    qsType: "0",
    count: 0,
    percentage: 0
  },
  {
    title: "其他类",
    qs: "0%",
    icon: iconArray[4],
    qsType: "0",
    count: 0,
    percentage: 0
  }
]);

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

const timeParams = computed(() => {
  return {
    startTime: moment(timeRange.value[0]).format("YYYY-MM-DD"),
    endTime: moment(timeRange.value[1]).format("YYYY-MM-DD")
  };
});

const maxQyCount = computed(() => {
  return Math.max(...areaTop5Data.value.map((item) => item.yjs));
});

const handleGetData = (data) => {
  bussinessLines.value = data.children;
};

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
        title: "政策业务类",
        qs: "0%",
        icon: iconArray[0],
        qsType: "0",
        count: 0,
        percentage: 0
      },
      {
        title: "系统技术类",
        qs: "0%",
        icon: iconArray[1],
        qsType: "0",
        count: 0,
        percentage: 0
      },
      {
        title: "征管流程类",
        qs: "0%",
        icon: iconArray[2],
        qsType: "0",
        count: 0,
        percentage: 0
      },
      {
        title: "税费服务类",
        qs: "0%",
        icon: iconArray[3],
        qsType: "0",
        count: 0,
        percentage: 0
      },
      {
        title: "其他类",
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
          type.count = item.suggestionCount;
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

const getDataPreviewTotal = () => {
  if (!params.value.labels || !params.value.labels.length) {
    qs.value = "";
    total.value = 0;
    return;
  }
  dataPreviewTotal(params.value).then((res) => {
    let data = res.data;
    if (data) {
      let zero = isZero(data.countRingValue);
      let countRingValue = "";
      if (zero) {
        countRingValue = data.countRingValue;
      } else {
        let negative = isNegative(data.countRingValue);
        countRingValue = negative
          ? data.countRingValue
          : "+" + data.countRingValue;
      }
      qs.value = countRingValue;
      total.value = data.suggestionCount;
    } else {
      qs.value = "";
      total.value = 0;
    }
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

const getLabels = () => {
  let labels = [];
  if (selected.value.length) {
    selected.value.forEach((item) => {
      labels.push({
        code: "suggested_classification",
        value: item
      });
    });
  }
  return labels;
};

const params = ref({
  startTime: "",
  endTime: "",
  labels: []
});
const setParams = () => {
  let labels = getLabels();
  params.value = {
    startTime: timeParams.value.startTime,
    endTime: timeParams.value.endTime,
    labels: [...labels, ...area.value]
  };
};

const top5Color = ["#F7413D", "#FF9249", "#28C8B2", "#3374EB"];
const getAreaTop5 = () => {
  if (!params.value.labels || !params.value.labels.length) {
    areaTop5Data.value = [];
    return;
  }
  areaLoading.value = true;
  areaTop5({
    ...params.value,
    parentArea: parentArea.value
  })
    .then((res) => {
      if (res.data && res.data.length) {
        areaTop5Data.value = res.data.map((item, index) => {
          return {
            name: item.name,
            bjl: Number(item.solveRatio && item.solveRatio.replace(/\%/, "")),
            yjs: item.suggestionCount || 0,
            color: top5Color[index] || top5Color[3],
            areaCode: item.areaCode
          };
        });
      } else {
        areaTop5Data.value = [];
      }
    })
    .finally(() => {
      areaLoading.value = false;
    });
};

const getDepartmentTop5 = () => {
  if (!params.value.labels || !params.value.labels.length) {
    departmentTop5Data.value = [];
    return;
  }
  departmentLoading.value = true;
  departmentTop5(params.value)
    .then((res) => {
      if (res.data && res.data.length) {
        departmentTop5Data.value = res.data.map((item, index) => {
          return {
            name: item.name,
            bjl: Number(item.solveRatio && item.solveRatio.replace(/\%/, "")),
            yjs: item.suggestionCount,
            color: top5Color[index] || top5Color[3]
          };
        });
      } else {
        departmentTop5Data.value = [];
      }
    })
    .finally(() => {
      departmentLoading.value = false;
    });
};

const getSuggestionsTop10 = () => {
  if (!params.value.labels || !params.value.labels.length) {
    suggestionsTop10Data.value = [];
    return;
  }
  suggestionLoading.value = true;
  suggestionsTop10(params.value)
    .then((res) => {
      if (res.data && res.data.length) {
        suggestionsTop10Data.value = res.data.map((item) => {
          return {
            ...item,
            yjs: item.suggestionCount || 0,
            bh: item.countRingValue || "0%",
            yjgs: `【${item.suggestedClassification}】【${item.businessItemSecond}(${item.commonTitle})`
          };
        });
      } else {
        suggestionsTop10Data.value = [];
      }
    })
    .finally(() => {
      suggestionLoading.value = false;
    });
};

const handleDownload = () => {
  downloadList("意见建议-全部明细数据", params.value);
};

const handleDialogSubmit = (formData) => {
  saveTracking(moduleList.srfx.yjjy.zdycx);
  router.push(
    `/opinionSuggestionMain?data=${aesEncrypt(JSON.stringify(formData))}`
  );
};

const getOtherData = () => {
  getDataPreviewTotal();
  getDepartmentTop5();
  getAreaTop5();
  getSuggestionsTop10();
};

const handleCustomQuery = () => {
  dialogRef.value.open({
    startTime: moment(timeRange.value[0]).format("YYYY-MM-DD"),
    endTime: moment(timeRange.value[1]).format("YYYY-MM-DD")
  });
};

const handleRowClick = (row) => {
  let newParams = {
    commonTitle: row.commonTitle,
    suggestions: row.suggestions
  };

  let queryParams = cloneDeep(params.value);

  const index = queryParams.labels.findIndex(
    (item) => item.code === "common_title"
  );
  if (index > -1) {
    queryParams.labels[index].value = row.commonTitle;
  } else {
    queryParams.labels.push({ code: "common_title", value: row.commonTitle });
  }
  router.push(
    `/suggestGroupDetail?data=${aesEncrypt(
      JSON.stringify(queryParams)
    )}&content=${aesEncrypt(JSON.stringify(newParams))}`
  );
};

watch(
  () => timeRange.value,
  (val) => {
    if (val.length) {
      getDataPreview();
    }
  },
  {
    immediate: true
  }
);

watch(
  () => selected.value,
  () => {
    setParams();
    getOtherData();
  },
  {
    deep: true
  }
);

onMounted(() => {
  saveTracking(moduleList.srfx.yjjy.sjgl);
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

.mt-16 {
  margin-top: 16px;
}

.chart {
  height: 240px;
}

.flex {
  display: flex;
  .left,
  .right {
    flex: 1;
    overflow: hidden;
  }
  .right {
    margin-left: 16px;
  }
}
.top-table {
  padding: 16px;
  :deep(.el-table) {
    --el-table-header-text-color: #000;
    width: 100%;
  }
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
</style>

<style lang="scss">
@import "@/assets/style/mixins/opened.scss";
@include opened {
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

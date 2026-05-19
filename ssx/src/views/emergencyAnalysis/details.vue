<template>
  <app-container
    :use-back="true"
    :use-channel="false"
    :title="['深度挖掘', '异动事件']"
  >
    <template #left>
      <app-left-panel class="detail-left-panel">
        <EventInformation :data="decodeData" />
      </app-left-panel>
    </template>
    <div class="content relative">
      <div class="flex justify-end mb-[10px]">
        <el-button
          type="primary"
          class="mr-4"
          plain
          :icon="Download"
          @click="handleDown"
          :disabled="
            !appealTrendList.length ||
            !hasMenuPerm(moduleList.srfx.ydsj.download)
          "
          >下载</el-button
        >
        <el-dropdown
          placement="bottom"
          trigger="click"
          v-if="appealTrendList.length"
          @command="handleCommand"
        >
          <el-button type="primary" plain :disabled="reportDisabled">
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
      <app-timeline
        :timeList="timeList"
        :active="-1"
        @change="handleTimelineChange"
        @playing="handleTimelinePlaying"
        @pause="handleTimelinePause"
      />
      <Sqlqs
        :data="qsData"
        x-key="date"
        y-key="count"
        show-legend
        :interval="interval"
        :loading="loading"
        title-height="32px"
      >
        <template #top-right>
          <el-radio-group v-model="timeType" :disabled="isPalying">
            <el-radio-button label="15">按15分钟</el-radio-button>
            <el-radio-button label="30">按30分钟</el-radio-button>
            <el-radio-button label="60">按60分钟</el-radio-button>
          </el-radio-group>
        </template>
      </Sqlqs>
      <div class="content-item">
        <div class="left overflow-hidden">
          <app-panel
            title="全国扩散趋势"
            @resize="handleResize"
            title-height="32px"
          >
            <div class="h-[420px] overflow-hidden">
              <div class="text-right pt-[10px] px-[20px] h-[40px]"></div>
              <app-echarts-scatter-map
                ref="countryRef"
                :data="chinaData"
                :area-code="chinaCode"
                name-key="city"
                value-key="appealNum"
                v-if="dataType === '0'"
                @click="handleAreaChange"
              ></app-echarts-scatter-map>
              <TimeTable
                v-if="dataType === '1' && dataSort === '0'"
                :data="chinaTimeTableData"
              />
              <AreaTable
                v-if="dataType === '1' && dataSort === '1'"
                :data="chinaAreaTableData"
              />
              <app-loading
                v-if="loading && !chinaData.length"
                height="100%"
                style="margin-top: -40px"
              />
            </div>
          </app-panel>
        </div>
        <div class="right overflow-hidden">
          <app-panel
            :title="`全省扩散趋势`"
            @resize="handleResize"
            title-height="32px"
          >
            <template #top-right>
              <el-radio-group v-model="dataType">
                <el-radio-button label="0">地图</el-radio-button>
                <el-radio-button label="1">表格</el-radio-button>
              </el-radio-group>
            </template>
            <div class="h-[420px] overflow-hidden">
              <div class="text-right pt-[10px] px-[20px] h-[40px]">
                <el-radio-group
                  v-model="dataSort"
                  size="small"
                  v-if="dataType === '1'"
                >
                  <el-radio-button label="0">按时间统计</el-radio-button>
                  <el-radio-button label="1">按地区统计</el-radio-button>
                </el-radio-group>
              </div>

              <app-echarts-lines-map
                ref="provienceRef"
                :data="provinceData"
                name-key="city"
                :area-code="currentProvince.code"
                value-key="appealNum"
                :first-city="firstCity"
                v-if="provinceData.length && dataType === '0'"
              ></app-echarts-lines-map>

              <app-loading
                v-if="loading && !provinceData.length"
                height="100%"
                style="margin-top: -40px"
              />
              <app-empty
                v-if="!loading && !provinceData.length && dataType === '0'"
                :text="emptyProvinceDataText"
                style="margin-top: -40px"
              />

              <TimeTable
                v-if="dataType === '1' && dataSort === '0'"
                :area-name="provinceArea.name"
                :area-code="provinceArea.code"
                :province-list="allProvince"
                :data="provinceTimeTableData"
                @change="handleAreaChange"
              />
              <AreaTable
                v-if="dataType === '1' && dataSort === '1'"
                :area-name="provinceArea.name"
                :area-code="provinceArea.code"
                :province-list="allProvince"
                :data="provinceAreaTableData"
                @change="handleAreaChange"
              />
            </div>
          </app-panel>
        </div>
      </div>
    </div>
    <report-dialog
      v-model="reportVisible"
      :params="reportParams"
      :type="reportType"
      :group-area="groupAreaList"
      :group-area-solve="groupAreaSolveList"
    >
    </report-dialog>
  </app-container>
</template>
<script setup>
import { useRoute } from "vue-router";
import { aesDecrypt } from "@/utils/safety.js";
import EventInformation from "./eventInformation.vue";
import { getSqlTrendsApi, downloadDemandListApi } from "@/api/ydsj";
import { ref, computed, watch } from "vue";
import { largeModelOptions } from "@/utils/common";
import ReportDialog from "./reportDialog.vue";
import { Download, Document } from "@element-plus/icons-vue";
import TimeTable from "./timeTable.vue";
import AreaTable from "./areaTable.vue";
import { guid } from "@/utils/guid";
import { groupBy } from "lodash";
import { checkReportLimit } from "@/api/rdbz";
import Sqlqs from "./sqlqs.vue";
import { moduleList } from "@/utils";
import { hasMenuPerm } from "@/utils/perm";
import { ElLoading } from "element-plus";
import { reportGroupAreaApi, reportGroupAreaSolveApi } from "@/api/ydsj";
defineOptions({
  name: "EmergencyDetail"
});
const route = useRoute();
const query = route.query;
const { data, queryData } = query;

const decodeQueryData = JSON.parse(aesDecrypt(queryData));
const decodeData = JSON.parse(aesDecrypt(data));
const reportVisible = ref(false);
//const decodeParent = JSON.parse(aesDecrypt(parent));
const reportDisabled = ref(true);
const appealTrendList = ref([]);
const timeList = ref([]);
const timelineIndex = ref(-1);
const trendData = ref([]);
const dataType = ref("0");
const dataSort = ref("0");
//decodeParent.parentName
//const provinceName = ref(decodeParent.parentName);
const countryRef = ref();
const provienceRef = ref();
const loading = ref(false);
const reportType = ref(0);
const defaultCode = "100000";
const chinaCode = ref(defaultCode);
const currentProvince = ref({
  name: "全省",
  code: defaultCode
});
const timeType = ref("30");
const isPalying = ref(false);
const groupAreaList = ref([]);
const groupAreaSolveList = ref([]);

// const handleTrendChange = (index) => {
//   timelineIndex.value = index - 1;
//   setDefaultCurrentProvice();
// };

const handleTimelineChange = (index) => {
  timelineIndex.value = index;
  setDefaultCurrentProvice();
};

const handleTimelinePlaying = () => {
  isPalying.value = true;
};
const handleTimelinePause = () => {
  isPalying.value = false;
};

const qsData = computed(() => {
  return appealTrendList.value.map((item) => {
    const data = item.data;
    const newData = data.map(({ date, count }, index) => {
      if (index > timelineIndex.value) {
        return {
          date,
          count: 0
        };
      } else {
        return {
          date,
          count
        };
      }
    });
    return {
      ...item,
      data: newData
    };
  });
});

const interval = computed(() => {
  if (timeType.value === "15") {
    return 3;
  } else if (timeType.value === "30") {
    return 1;
  }
  return 0;
});

const reportParams = ref({
  startTime: decodeQueryData.startTime,
  endTime: decodeQueryData.endTime,
  labels: decodeQueryData.labels,
  allArea: decodeData.allArea,
  event: decodeData,
  timeList: [],
  trendData: []
});

const chinaData = computed(() => {
  let data = trendData.value.at(timelineIndex.value);
  if (data) {
    return data.countryAppealNumDistribution;
  }
  return [];
});

const emptyProvinceDataText = computed(() => {
  if (currentProvince.value.code.toString() !== defaultCode) {
    return `当前时间段，暂无${currentProvince.value.name}扩散趋势数据`;
  } else {
    return `当前时间段，暂无扩散趋势数据`;
  }
});

const allProvince = computed(() => {
  let set = new Set();
  trendData.value.forEach(({ countryAppealNumDistribution }) => {
    countryAppealNumDistribution.forEach((i) => {
      //set 去重 不能是对象 转成字符串
      set.add(
        JSON.stringify({
          name: i.city,
          code: i.code
        })
      );
    });
  });
  return Array.from(set).map((i) => JSON.parse(i));
});

const provinceArea = computed(() => {
  if (currentProvince.value.code.toString() !== defaultCode) {
    return currentProvince.value;
  } else {
    return allProvince.value.length
      ? allProvince.value[0]
      : currentProvince.value;
  }
});

const chinaTimeTableData = computed(() => {
  return trendData.value.map((item) => {
    const { date, countryAppealNumDistribution, count } = item;
    let total = 0;
    const children = countryAppealNumDistribution
      .map((i) => {
        total += i.appealNum;
        return {
          uuid: guid.newGUID(),
          date: "",
          name: i.city,
          count: i.appealNum
        };
      })
      .filter((item) => {
        return item.name && item.name !== "null";
      });
    return {
      uuid: guid.newGUID(),
      date: date,
      name: "/",
      count: total,
      children: children
    };
  });
});

const chinaAreaTableData = computed(() => {
  let list = [];
  trendData.value.forEach((item) => {
    const { date, countryAppealNumDistribution } = item;
    countryAppealNumDistribution.forEach((i) => {
      list.push({
        uuid: guid.newGUID(),
        date: date,
        name: i.city,
        count: i.appealNum
      });
    });
  });
  list = list.filter((item) => {
    return item.name && item.name !== "null";
  });
  const map = groupBy(list, (item) => {
    return item.name;
  });
  const result = [];
  for (let name in map) {
    let total = 0;
    const children = map[name].map((i) => {
      total += i.count;
      return {
        uuid: i.uuid,
        name: "",
        count: i.count,
        date: i.date
      };
    });
    result.push({
      uuid: guid.newGUID(),
      date: "/",
      name: name,
      count: total,
      children
    });
  }
  return result;
});

const provinceTimeTableData = computed(() => {
  return trendData.value.map((item) => {
    const { date, cityAppealNumDistribution, count } = item;
    let total = 0;
    const children = filterCurrentProvinceData(cityAppealNumDistribution)
      .map((i) => {
        total += i.appealNum;
        return {
          uuid: guid.newGUID(),
          date: "",
          name: i.city,
          count: i.appealNum
        };
      })
      .filter((item) => {
        return item.name && item.name !== "null";
      });
    return {
      uuid: guid.newGUID(),
      date: date,
      name: "/",
      count: total,
      children: children
    };
  });
});

const provinceAreaTableData = computed(() => {
  let list = [];
  trendData.value.forEach((item) => {
    const { date, cityAppealNumDistribution } = item;
    filterCurrentProvinceData(cityAppealNumDistribution).forEach((i) => {
      list.push({
        uuid: guid.newGUID(),
        date: date,
        name: i.city,
        count: i.appealNum
      });
    });
  });
  list = list.filter((item) => {
    return item.name && item.name !== "null";
  });
  const map = groupBy(list, (item) => {
    return item.name;
  });
  const result = [];
  for (let name in map) {
    let total = 0;
    const children = map[name].map((i) => {
      total += i.count;
      return {
        uuid: i.uuid,
        name: "",
        count: i.count,
        date: i.date
      };
    });
    result.push({
      uuid: guid.newGUID(),
      date: "/",
      name: name,
      count: total,
      children
    });
  }
  return result;
});

const filterCurrentProvinceData = (cities) => {
  const { code } = currentProvince.value;
  const jhdls = ["350200", "330200", "370200", "440300", "210200"];
  //计划单列市  取前4位
  let prefix = code.slice(0, 2);
  if (jhdls.includes(code)) {
    prefix = code.slice(0, 4);
  }
  const res = cities.filter((i) => {
    //通过省查市，但是查到了计划单列市的区县
    let isJhdlsCounty = false;
    if (prefix.length === 2 && i.code) {
      isJhdlsCounty = jhdls.includes(i.code.slice(0, 4) + "00");
    }
    return i.code && i.code.startsWith(prefix) && !isJhdlsCounty;
  });
  return res;
};

const provinceData = computed(() => {
  let data = trendData.value.at(timelineIndex.value);
  if (data) {
    return filterCurrentProvinceData(data.cityAppealNumDistribution);
  }
  return [];
});

const firstCity = computed(() => {
  let data = trendData.value.at(timelineIndex.value);
  if (data) {
    return data.firstCity;
  }
  return "";
});

const handleResize = () => {
  countryRef.value && countryRef.value.resize();
  provienceRef.value && provienceRef.value.resize();
};

const setDefaultCurrentProvice = () => {
  const anhui = chinaData.value.find((item) => {
    return item.code === "340000";
  });
  //有安徽 默认安徽 没有安徽取第一条
  if (anhui) {
    currentProvince.value = {
      name: anhui.city,
      code: anhui.code
    };
  } else {
    if (chinaData.value.length) {
      currentProvince.value = {
        name: chinaData.value[0]?.city,
        code: chinaData.value[0]?.code
      };
    } else {
      currentProvince.value = {
        code: defaultCode,
        name: "全国"
      };
    }
  }
};

const getTrendData = async () => {
  loading.value = true;
  try {
    const params = Object.assign({}, decodeQueryData, {
      timeType: timeType.value
    });
    const res = await getSqlTrendsApi(params);
    if (res.data && res.data.length) {
      timeList.value = res.data.map((i) => i.date);
      timelineIndex.value = timeList.value.length - 1;
      trendData.value = res.data;
      setDefaultCurrentProvice();
      reportParams.value.timeList = timeList.value;
      reportParams.value.trendData = trendData.value;
      appealTrendList.value = [
        {
          name: "诉求总量",
          data: res.data || [],
          color: "#3374EB",
          barColor: ["rgba(73,158,237,0.00)", "rgba(73,158,237,0.6)"]
        }
      ];
    }
  } catch (e) {
    console.log(e);
  } finally {
    loading.value = false;
    reportDisabled.value = false;
  }
};

const handleCommand = async (index) => {
  const { startTime, endTime, allArea, emergencyId } = decodeQueryData;
  const param = {
    startTime,
    endTime,
    labels: allArea,
    emergencyId
  };
  groupAreaList.value = [];
  groupAreaSolveList.value = [];
  let instance = ElLoading.service({ fullscreen: true, text: "数据加载中..." });
  try {
    await checkReportLimit();
    const [groupAreaRes, groupAreaSolveRes] = await Promise.all([
      reportGroupAreaApi(param),
      reportGroupAreaSolveApi(param)
    ]);
    groupAreaList.value = groupAreaRes.data || [];
    groupAreaSolveList.value = groupAreaSolveRes.data || [];
    reportType.value = index;
    reportVisible.value = true;
  } catch (e) {
    console.log(e);
  } finally {
    instance.close();
  }
};

const handleAreaChange = (province) => {
  currentProvince.value = province;
};

const handleDown = () => {
  downloadDemandListApi("异动原始诉求", decodeQueryData);
};

watch(() => timeType.value, getTrendData, {
  immediate: true
});
</script>
<style lang="scss" scoped>
.title {
  display: flex;
  width: 880px;
  align-items: center;
  cursor: pointer;
  font-size: 26px;
  color: #1b2337;
  font-weight: bold;
}
.content {
  overflow-y: auto;
  overflow-x: hidden;
  height: 100%;
  &-item {
    display: flex;
    margin-top: 20px;
    .left,
    .right {
      flex: 1;
    }
    .right {
      margin-left: 20px;
    }
  }
}
.detail-left-panel {
  width: 410px;
}
</style>

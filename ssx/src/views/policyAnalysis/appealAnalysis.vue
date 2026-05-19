<template>
  <div class="appeal-analysis">
    <StaticInfo :data="staticData" v-if="!staticLoading" />
    <app-loading v-else />
    <app-trend-timeline-chart
      ref="trendRef"
      :data="appealTrendList"
      :loading="loading"
      :empty="!appealTrendList.length"
      useDateChange
      x-key="date"
      useTypeChange
      y-key="count"
      title="诉求量趋势图"
      @change="handleTrendChange"
      @chart-click="handleChartClick"
    />
    <div class="fb item">
      <div class="left">
        <SelectTypeMap
          :loading="loading"
          :data="chinaData"
          :show-keys="chinaMapValueKey"
          :area-code="chinaCode"
          name-key="city"
          value-key="appealNum"
          @map-click="handleChinaMapClick"
        />
      </div>
      <div class="right">
        <SelectTypeMap
          :loading="loading"
          :data="provinceData"
          :show-keys="chinaMapValueKey"
          :area-code="provinceCode"
          :title="provinceName"
          :show-visual-map="true"
          name-key="city"
          value-key="appealNum"
        />
      </div>
    </div>
    <HotQuestion
      class="item"
      :data="hotQuestionList"
      :loading="hotLoading"
      :type="type"
    />
    <PaymentAdvice class="item" :data="paymentAdviceList" />
  </div>
</template>

<script setup>
import { ref, onMounted, onActivated } from "vue";
import StaticInfo from "../components/staticInfo.vue";
import HotQuestion from "./hotQuestion.vue";
import PaymentAdvice from "./paymentAdvice.vue";
import SelectTypeMap from "./selectTypeMap.vue";
import { area_parent_default } from "@/utils/common";
import { getInformation, getQuestions, trendCharts } from "@/api/zcfx";
import { aesEncrypt } from "@/utils/safety";
import { useRouter } from "vue-router";
import { useLongParams } from "@/hooks/useLongParams";

const emit = defineEmits(["click", "chart-click"]);
const props = defineProps({
  params: {
    type: Object,
    required: true
  },
  type: {
    type: String,
    required: true
  },
  fileList: {
    type: Array,
    default: () => []
  },
  tabType: {
    type: String,
    required: true
  }
});
const router = useRouter();
const trendRef = ref();
const timelineIndex = ref(-1);
const staticData = ref([]);
const paymentAdviceList = ref([]);
const appealTrendList = ref([]);
const hotQuestionList = ref([]);
const loading = ref(true);
const staticLoading = ref(true);
const chinaCode = ref("100000");
const hotLoading = ref(false);
const provinceName = ref(props.params.parentName || area_parent_default().name);
const provinceCode = ref(props.params.parentCode || area_parent_default().code);

const chinaMapValueKey = ref(["appealNum", "ratio", "appealIntensity"]);

const chinaData = ref([]);
const provinceData = ref([]);

const chartData = ref([]);

const setMapDataByPoint = (point) => {
  if (!point) {
    return;
  }
  const orgData = point.orgData;
  if (!orgData) {
    chinaData.value = point.countryAppealNumDistribution || [];
    provinceData.value = (point.cityAppealNumDistribution || []).map((item) => {
      return {
        ...item,
        ratioNum: Number(item.ratio ? item.ratio.replace("%", "") : 0),
        appealIntensityNum: Number(
          item.appealIntensity ? item.appealIntensity.replace("‱", "") : 0
        )
      };
    });
  } else {
    const cityAppealNumDistributionList = orgData.map((item) => {
      return item.cityAppealNumDistribution;
    });
    const countryAppealNumDistribution = orgData.map((item) => {
      return item.countryAppealNumDistribution;
    });
    provinceData.value = mergeData(cityAppealNumDistributionList).map(
      (item) => {
        return {
          ...item,
          ratioNum: Number(item.ratio ? item.ratio.replace("%", "") : 0),
          appealIntensityNum: Number(
            item.appealIntensity ? item.appealIntensity.replace("‱", "") : 0
          )
        };
      }
    );
    chinaData.value = mergeData(countryAppealNumDistribution);
  }
  if (chinaData.value.length && provinceCode.value === "100000") {
    provinceCode.value = chinaData.value[0].code;
    provinceName.value = chinaData.value[0].city;
  }
};

const getInformationData = () => {
  staticLoading.value = true;
  getInformation(props.params).then((res) => {
    staticLoading.value = false;
    if (res.data) {
      let data = res.data;
      //按文件 按举措查询 这块展示的数据不一样
      if (props.type === "file") {
        staticData.value = [
          {
            title: "文件发布时间",
            desc: props.params.filePublishTime.slice(0, 10)
          },
          {
            title: "发布7日内诉求量",
            desc: data.sevenDayAppealNum
          },
          {
            title: "诉求达峰时间",
            desc: data.appealNumMaxTime,
            tooltip:
              "统计自文件发布之日起，相关诉求量最高的日期；若存在多个峰值日期，则选取时间顺序最早的日期"
          },
          {
            title: "政策反应程度",
            desc: data.policyResponseIntensity,
            tooltip: "7日内诉求量高于300为强，低于为100为弱，中间为中"
          },
          {
            title: "解决率",
            desc: data.solutionRate,
            tooltip: "统计所选时间、地域内，相关诉求解决率"
          },
          {
            title: "累计诉求量",
            desc: data.appealNum,
            tooltip: "统计所选时间、地域内，相关诉求量合计数",
            numClick: () => {
              const p = aesEncrypt(
                JSON.stringify({
                  type: props.type,
                  ...props.params,
                  tabType: props.tabType
                })
              );
              router.push({
                name: "AppealNumDrill",
                query: {
                  queryUuid: useLongParams().save(p)
                }
              });
            }
          },
          {
            title: "诉求人数量",
            desc: data.appealPeopleNum,
            tooltip: "统计所选时间、地域内，相关诉求的诉求人去重数"
          }
        ];
      } else if (props.type === "policy") {
        staticData.value = [
          {
            title: "解决率",
            desc: data.solutionRate,
            tooltip: "统计所选时间、地域内，相关诉求解决率"
          },
          {
            title: "累计诉求量",
            desc: data.appealNum,
            tooltip: "统计所选时间、地域内，相关诉求量合计数",
            numClick: () => {
              const p = aesEncrypt(
                JSON.stringify({
                  type: props.type,
                  ...props.params,
                  fileList: props.params.measuresName,
                  tabType: props.tabType
                })
              );
              router.push({
                name: "AppealNumDrill",
                query: {
                  queryUuid: useLongParams().save(p)
                }
              });
            }
          },
          {
            title: "诉求人数量",
            desc: data.appealPeopleNum,
            tooltip: "统计所选时间、地域内，相关诉求的诉求人去重数"
          }
        ];
      }
      paymentAdviceList.value = data?.paymentAdviceList || [];
    }
  });
};

const getTrendData = () => {
  loading.value = true;
  trendCharts(props.params).then((res) => {
    if (res.data && res.data.length) {
      const trendData = res.data.map((item) => {
        return {
          ...item,
          count: item.count,
          date: item.date
        };
      });
      appealTrendList.value = [
        {
          name: "诉求总量",
          data: trendData,
          color: "#3374EB",
          barColor: ["rgba(73,158,237,0.00)", "rgba(73,158,237,0.6)"],
          markPoint: [
            {
              type: "max",
              name: "Max",
              symbol: "circle",
              symbolSize: [8, 8],
              itemStyle: { color: "red" }
            },
            {
              type: "min",
              name: "Min",
              symbol: "circle",
              symbolSize: [8, 8],
              itemStyle: { color: "green" }
            }
          ]
        }
      ];
    }
    loading.value = false;
  });
};

const getHotQuestion = () => {
  hotLoading.value = true;
  getQuestions(props.params).then((res) => {
    hotLoading.value = false;
    hotQuestionList.value = res.data || [];
  });
};

const handleTrendChange = (_index, currentChartData) => {
  chartData.value = currentChartData[0].data;
  const lastPoint = currentChartData[0].data.at(-1);
  setMapDataByPoint(lastPoint);
};

const mergeData = (list) => {
  if (!list.length) {
    return [];
  }
  const formatPercent = (num) => {
    if (!Number.isFinite(num)) {
      return "0%";
    }
    const s = num.toFixed(2).replace(/\.?0+$/, "");
    return s + "%";
  };
  let map = {};
  list.forEach((item) => {
    item.forEach((item2) => {
      if (!map[item2.city]) {
        map[item2.city] = {
          //todo 诉求强度暂时只取第一个月的  如果有计算规则 再改吧
          appealIntensity: item2.appealIntensity,
          appealNum: item2.appealNum,
          city: item2.city,
          code: item2.code,
          ratio: Number(item2.ratio && item2.ratio.split("%")[0]) || 0
        };
      } else {
        map[item2.city].appealNum += item2.appealNum;
        map[item2.city].ratio +=
          Number(item2.ratio && item2.ratio.split("%")[0]) || 0;
      }
    });
  });
  return Object.values(map).map((item) => {
    return {
      ...item,
      //和元数据保持一致
      ratio: formatPercent(item.ratio)
    };
  });
};

const handleChinaMapClick = (province) => {
  provinceName.value = province.name;
  provinceCode.value = province.code;
};

const handleChartClick = (params) => {
  const idx = Number(params?.dataIndex);
  const point = chartData.value[idx];
  setMapDataByPoint(point);
};

const init = () => {
  getInformationData();
  getTrendData();
  getHotQuestion();
};

onMounted(() => {
  init();
});

onActivated(() => {
  init();
});
</script>

<style lang="scss" scoped>
.appeal-analysis {
  height: 100%;
  overflow: auto;
  .item {
    margin-top: 20px;
  }
  .fb {
    display: flex;
    .left,
    .right {
      flex: 1;
    }
    .right {
      margin-left: 20px;
    }
  }
}
</style>

<template>
  <app-container
    :use-channel="false"
    use-back
    :title="['资源管理', '用户分析']"
  >
    <div class="user-analysis">
      <div class="user-analysis-top flex justify-between">
        <div class="user-analysis-top-left">
          <app-time-range
            :rangeList="rangeList"
            v-model:timeRangeType="rangeType"
            v-model:timeRange="timeRange"
          />
        </div>
        <div class="user-analysis-top-right">
          <app-area-popover v-model="areaCode" />
        </div>
      </div>
      <div class="mt-[20px]">
        <Overview
          :data="overviewData"
          :visitedCount="visitedCount"
          :usedCount="usedCount"
          :loading="overviewLoading"
        />
      </div>
      <div class="mt-[20px] flex chart-warpper">
        <div class="item">
          <Distribution
            title="用户访问量分布"
            class="flex-1"
            name-text="访问量"
            :data="visitedData"
          />
        </div>
        <div class="item">
          <Distribution
            title="用户使用量分布"
            class="flex-1 ml-[20px]"
            name-text="使用量"
            :data="usedData"
          />
        </div>
      </div>
      <div class="mt-[20px]">
        <Module :data="moduleData" />
      </div>
    </div>
  </app-container>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { area_default } from "@/utils/common";
import { useDate } from "@/hooks/useDate";
import {
  statSumApi,
  statByTimeApi,
  statByAreaApi,
  statByModuleApi
} from "@/api/log";
import Overview from "./overview.vue";
import Distribution from "./distribution.vue";
import Module from "./module.vue";

const rangeList = ref([
  {
    name: "日报",
    value: "3"
  },
  {
    name: "周报",
    value: "2"
  },
  {
    name: "月报",
    value: "1"
  },
  {
    name: "年报",
    value: "0"
  }
]);
const timeRange = ref(useDate().today);
const rangeType = ref("3");
const overviewLoading = ref(false);
const distributionLoading = ref(false);
const moduleLoading = ref(false);

const areaCode = ref(area_default().id);

const visitedCount = ref(0);
const usedCount = ref(0);
const overviewData = ref([]);

const visitedData = ref([]);

const usedData = ref([]);

const moduleData = ref([]);

const params = computed(() => {
  return {
    areaId: areaCode.value.toString(),
    startTime: timeRange.value[0],
    endTime: timeRange.value[1]
  };
});

const getData = async (type) => {
  const { data } = await statSumApi(
    Object.assign({}, params.value, {
      businessType: type
    })
  );
  return data;
};

const getTotalData = async () => {
  visitedCount.value = await getData("1");
  usedCount.value = await getData("2");
};

const getDataByTime = async (type) => {
  const { data } = await statByTimeApi(
    Object.assign({}, params.value, {
      businessType: type
    })
  );
  return data;
};

const getTimeData = async () => {
  const data1 = await getDataByTime("1");
  const data2 = await getDataByTime("2");
  let timeData = [];
  data1.forEach((item) => {
    let date = item.date;
    const item2 = data2.find((item2) => item2.date === date);
    if (rangeType.value === "3" && date.length > 10) {
      //日报  date带年月日太长了 只保留时分秒
      //因为日期可以自己选择 所以要判断一下长度
      date = date.substr(11);
    }
    timeData.push({
      name: date,
      value: [item.count, item2.count]
    });
  });
  overviewData.value = timeData;
};

const getDataByArea = async (type) => {
  const { data } = await statByAreaApi(
    Object.assign({}, params.value, {
      businessType: type
    })
  );
  return data;
};

const getDataByModule = async (type) => {
  const { data } = await statByModuleApi(
    Object.assign({}, params.value, {
      businessType: type
    })
  );
  return data;
};

const getOverviewData = async () => {
  overviewLoading.value = true;
  await getTotalData();
  await getTimeData();
  overviewLoading.value = false;
};

const getDistributionData = async () => {
  distributionLoading.value = true;
  const data1 = await getDataByArea("1");
  const data2 = await getDataByArea("2");
  visitedData.value = data1.map((item) => {
    return {
      name: item.name,
      value: item.countInt
    };
  });
  usedData.value = data2.map((item) => {
    return {
      name: item.name,
      value: item.countInt
    };
  });
  distributionLoading.value = false;
};

const getModuleData = async () => {
  moduleLoading.value = true;
  //本来不需要type，但是接口要求必须有，随便传个1
  const data = await getDataByModule("1");

  moduleData.value = data.map((item) => {
    return {
      moduleName: item.moduleName.split(","),
      visitedCount: item.visitCount,
      useCount: item.usageCount
    };
  });
  moduleLoading.value = false;
};

const init = () => {
  getOverviewData();
  getDistributionData();
  getModuleData();
};

watch(
  () => params.value,
  () => {
    init();
  },
  {
    immediate: true
  }
);
</script>

<style lang="scss" scoped>
.user-analysis {
  height: 100%;
  overflow: auto;
}

.chart-warpper {
  .item {
    flex: 1;
  }
}

@media screen and (max-width: 1919px) {
  .chart-warpper {
    flex-direction: column;
    .item:nth-child(2) {
      margin-top: 20px;
    }
  }
}
</style>

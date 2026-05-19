<template>
  <app-container
    useActBeforeComplaintMenu
    :use-channel="false"
    use-back
    :use-collapse="false"
    min-width="1600px"
    :title="['未诉先办', '根据历史诉求研判']"
  >
    <template #left></template>
    <template #right>
      <Right
        :params="params2"
        :template1="template1Str"
        :template2="template2Str"
        :template3="template3Str"
        :hotAreaData="promptData.hotAreaData"
        :ready="isReady"
      />
    </template>
    <div class="flex h-full main">
      <div class="left">
        <WorkOrder
          :params="params"
          :download="false"
          :size="50"
          @requested="handleOrderRequested"
        />
      </div>
      <div class="right flex-1">
        <div class="h-full overflow-auto">
          <div class="detail-title">
            <div class="detail-title-text ellipsis">{{ decodeData.name }}</div>
          </div>
          <div>
            <app-overview
              :data="overviewData"
              :use-bg="false"
              v-if="!loading && overviewData.length"
            />
            <app-loading v-if="loading" />
            <app-empty v-if="!loading && !overviewData.length" />
          </div>
          <SqlqsChart
            class="mt20"
            :params="params"
            use-date-change
            @requested="handleTrendRequested"
          />
          <HotArea
            class="mt20"
            :region="region"
            :params="params"
            @requested="handleAreaRequested"
          />
          <Causes
            style="display: none"
            class="mt20"
            :params="params"
            @requested="handleCauseRequested"
          />
          <!-- <app-label-map
            class="mt20"
            :params="params"
            :title="decodeData.name"
          /> -->
          <app-label-clustering-map
            class="mt20"
            :params="params"
            :title="decodeData.name"
          />
        </div>
      </div>
    </div>
  </app-container>
</template>

<script setup>
defineOptions({
  name: "WsxbHistoryDetail"
});
import { computed, onMounted, ref, watch } from "vue";
import { aesDecrypt } from "@/utils/safety";
import { useRoute } from "vue-router";
import WorkOrder from "@/views/entryQuery/workOrder.vue";
import SqlqsChart from "@/views/entryQuery/sqlqsChart.vue";
import HotArea from "@/views/entryQuery/hotArea.vue";
import Causes from "@/views/entryQuery/causes.vue";
import Right from "./detailRight.vue";
import { pageHotQuestion } from "@/api/wtfx";
import { getAreaByLabel, getAreaValueByLabel } from "@/utils/labels";
import { getHotspotTopNAreaApi } from "@/api/wsxb";
import {
  getHistoryPrompt1,
  getHistoryPrompt2,
  getHistoryPrompt3
} from "@/api/prompt";
const route = useRoute();
const params = ref(JSON.parse(aesDecrypt(route.query.params)));
const decodeData = ref(JSON.parse(aesDecrypt(route.query.data)));
const overviewData = ref([]);
const loading = ref(true);
const region = ref("");
const promptData = ref({
  trendData: [],
  areaData: [],
  orderData: [],
  causeData: [],
  hotAreaData: []
});

const requested = ref({
  total: false,
  trend: false,
  area: false,
  order: false,
  cause: false,
  hotArea: false
});

const template1Str = ref("");
const template2Str = ref("");
const template3Str = ref("");

const params2 = computed(() => {
  return {
    ...params.value,
    hotQuestion: decodeData.value.name
  };
});

const isReady = computed(() => {
  return Object.values(requested.value).every((item) => item);
});

const getOverview = () => {
  loading.value = true;
  pageHotQuestion(
    Object.assign({}, params.value, {
      pageSize: 1,
      pageNum: 1
    })
  ).then((res) => {
    loading.value = false;
    let overview = res?.data?.data ? res.data.data[0] : null;
    if (!overview) {
      overview = {
        count: "0",
        person: "0",
        solve: "0",
        countRate: "0%",
        personRate: "0%",
        solveRate: "0%"
      };
    }
    overviewData.value = [
      {
        name: "诉求量",
        count: overview.count,
        ratio: overview.countRate
      },
      {
        name: "诉求人数",
        count: overview.person,
        ratio: overview.personRate
      },
      {
        name: "解决率",
        count: overview.solve,
        ratio: overview.solveRate
      }
    ];
    requested.value.total = true;
  });
};

const handleOrderRequested = (data) => {
  promptData.value.orderData = data;
  requested.value.order = true;
};

const handleTrendRequested = (data) => {
  promptData.value.trendData = data;
  requested.value.trend = true;
};

const handleAreaRequested = (data) => {
  promptData.value.areaData = data;
  requested.value.area = true;
};

const handleCauseRequested = (data) => {
  promptData.value.causeData = data;
  requested.value.cause = true;
};

const getTopNArea = async () => {
  //上升较快 需要调topN 地域
  if (decodeData.value.type === 0) {
    const { data } = await getHotspotTopNAreaApi(params.value);
    promptData.value.hotAreaData = data;
  } else {
    const currentArea = getAreaByLabel(params.value.labels);
    promptData.value.hotAreaData = currentArea ? [currentArea] : [];
  }
  requested.value.hotArea = true;
};

onMounted(async () => {
  const areaValues = getAreaValueByLabel(params.value.labels);
  region.value = areaValues.at(-1) || "全国";
  await getTopNArea();
  getOverview();
});

watch(isReady, async (val) => {
  if (val) {
    const [prompt1, prompt2, prompt3] = await Promise.all([
      getHistoryPrompt1(
        overviewData.value[0]?.count || 0,
        promptData.value,
        decodeData.value.name
      ),
      getHistoryPrompt2(promptData.value, decodeData.value.name, [
        params.value.startTime,
        params.value.endTime
      ]),
      getHistoryPrompt3(promptData.value, decodeData.value.name, [
        params.value.startTime,
        params.value.endTime
      ])
    ]);
    template1Str.value = prompt1;
    template2Str.value = prompt2;
    template3Str.value = prompt3;
  }
});
</script>

<style lang="scss" scoped>
:deep(.app-container-center) {
  background-color: transparent;
  padding: 0;
}

// .detail-title {
//   display: flex;
//   align-items: center;
//   line-height: 32px;
//   margin-bottom: 40px;
//   justify-content: center;
//   &-left {
//     cursor: pointer;
//     font-size: 26px;
//     color: #1b2337;
//     font-weight: bold;
//   }
//   &-right {
//     margin-left: 15px;
//     cursor: pointer;
//     img {
//       //图片有点歪  下面多了点留白
//       width: 30px;
//       display: block;
//       margin-top: 2px;
//     }
//   }
// }

.main {
  width: 100%;
  .left,
  .right {
    background-color: rgba(255, 255, 255, 0.6);
    border-radius: 20px;
    padding: 20px;
  }
  .left {
    width: 400px;
  }
  .right {
    margin-left: 20px;
    overflow: auto;
  }
}

.detail-title {
  display: flex;
  align-items: center;
  line-height: 32px;
  margin-bottom: 40px;
  &-text {
    width: 100%;
    cursor: pointer;
    font-size: 26px;
    color: #1b2337;
    font-weight: bold;
    text-align: center;
  }
}
</style>

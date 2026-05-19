<template>
  <app-container
    useActBeforeComplaintMenu
    :useChannel="false"
    use-back
    :onBack="handleBack"
    :title="['未诉先办', '根据新政策研判']"
  >
    <template #left></template>
    <div class="h-full flex flex-col">
      <div class="flex justify-end">
        <app-time-popover
          v-model:startTime="startTime"
          v-model:endTime="endTime"
          @change="setParams"
        />
        <app-area-popover v-model="areaCode" @change="handleAreaChange" />
      </div>
      <div class="flex-1 h-full overflow-hidden">
        <div
          class="h-full overflow-auto use-scrollbar pr-2"
          v-show="!isDetails"
        >
          <div class="h-[610px] flex w-full overflow-hidden">
            <app-panel class="h-full left-panel">
              <Policy
                :title="title"
                :measure2List="measure2List"
                :content="originContent.content"
              ></Policy>
            </app-panel>
            <app-panel class="h-full right-panel">
              <HistoryPolicy
                :params="params"
                ref="historyPlicyRef1"
                :use-api="!tableData.length && !isDetails"
                :table-data="tableData"
                use-detail
                :default-sort="defaultSort"
                @get-data="handleGetData"
                @sort-change="handleSortChange"
                @detail="handleDetail"
              ></HistoryPolicy>
              <PolicyVideo
                :params="decodeData"
                class="mt-4"
                @requested="handleRequested1"
              ></PolicyVideo>
            </app-panel>
          </div>
          <div>
            <policyWebPage
              v-if="templateText"
              :templateText="templateText"
              @requested="handleRequested2"
            />
            <div class="w-full text-center mt-10 mb-5">
              <el-button
                size="large"
                class="yp-button"
                type="primary"
                :disabled="!tableRequested || !requested2 || !requested1"
                @click="handleClick"
                >开始研判</el-button
              >
            </div>
          </div>
        </div>
        <div
          class="h-full overflow-auto use-scrollbar pr-2 w-full"
          v-show="isDetails"
        >
          <app-panel>
            <div class="flex">
              <HistoryPolicy
                class="mb-5 w-1/2"
                :params="params"
                ref="historyPlicyRef2"
                :use-api="!tableData.length && isDetails"
                :table-data="tableData"
                :default-sort="defaultSort"
                @get-data="handleGetData"
                @sort-change="handleSortChange"
              ></HistoryPolicy>
              <HistoryAffectedPeople
                :params="params"
                class="w-1/2"
                :audience-list-first="audienceListFirst"
                @requested="handleHistoryAffectedPeople"
              ></HistoryAffectedPeople>
            </div>
          </app-panel>
          <HistoricalDemand
            class="mt-4"
            :loading="loading"
            :data="list"
            label-field="hotQuestion"
            value-field="count"
            percent-field="countRate"
            :colGap="28"
          />
          <TargetAudience
            class="mt-4"
            :params="params"
            @requested="handleTargetAudience"
          ></TargetAudience>
        </div>
      </div>
    </div>
  </app-container>
</template>

<script setup>
defineOptions({
  name: "WsxbPolicyDetail"
});
import { ref, watch, computed, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { area_default, area_all_default } from "@/utils/common";
import { aesDecrypt, aesEncrypt } from "@/utils/safety.js";
import { pagePolicyHotDemandApi } from "@/api/wsxb";
import HistoryPolicy from "./historyPolicy.vue";
import HistoryAffectedPeople from "./historyAffectedPeople.vue";
import PolicyVideo from "./policyVideo.vue";
import TargetAudience from "./targetAudience.vue";
import HistoricalDemand from "./historicalDemand.vue";
import Policy from "./policy.vue";
import { defaultTimeRange } from "@/hooks/useDate";
import policyWebPage from "./policyWebPage.vue";
import { getAboutPolicyWebPages } from "@/api/prompt";
import { useLongParams } from "@/hooks/useLongParams";

const route = useRoute();
const router = useRouter();
const query = route.query;
const { data } = query;
const isDetails = ref(false);
const loading = ref(false);
const tableRequested = ref(false);
const requested1 = ref(false);
const requested2 = ref(false);
const decodeData = JSON.parse(aesDecrypt(data));
const { title, measure2List, id } = decodeData;
const originContent = JSON.parse(useLongParams().get(decodeData.queryUuid));
const list = ref([]);
const tableData = ref([]);
const historyPlicyRef1 = ref(null);
const historyPlicyRef2 = ref(null);
const areaCode = ref(area_default().id);
const startTime = ref(defaultTimeRange().startTime);
const endTime = ref(defaultTimeRange().endTime);
const area = ref(area_all_default());
const templateText = ref("");
const color = [
  "linear-gradient(90deg, #ff6b6b, #F7413D)",
  "linear-gradient(90deg, #ffb347, #FF9249)",
  "linear-gradient(90deg, #e5d604, #ffc107)"
];
const defaultSort = ref({ prop: "publishTime", order: "descending" });

const params = ref({
  startTime: startTime.value,
  endTime: endTime.value,
  labels: area.value,
  fileId: decodeData.id
});
const audienceListFirst = ref([]);
const handleTargetAudience = (list) => {
  audienceListFirst.value = list;
};

const handleRequested1 = () => {
  requested1.value = true;
};

const handleRequested2 = () => {
  requested2.value = true;
};

const getPolicyHotDemand = (queryParams) => {
  loading.value = true;
  list.value = [];
  pagePolicyHotDemandApi(queryParams).then((res) => {
    if (res.data.data && res.data.data.length > 0) {
      list.value = res.data.data.map((item, index) => {
        return {
          ...item,
          countRate: Number(item.countRate.replace("%", "")),
          color: color[index]
        };
      });
    }
    loading.value = false;
  });
};

onMounted(async () => {
  const result = await getAboutPolicyWebPages(
    decodeData.title,
    decodeData.measure2List,
    originContent.content.replace(/<br\s*\/?>/g, "\n").replace(/<[^>]+>/g, "")
  );
  templateText.value = result;
});

const handleSortChange = ({ prop, order }) => {
  defaultSort.value = { prop, order };
  tableData.value = [];
};

const handleGetData = (data) => {
  tableRequested.value = true;
  if (data && data.length > 0) {
    tableData.value = data;
  }
};

const setParams = () => {
  params.value = {
    startTime: startTime.value,
    endTime: endTime.value,
    labels: area.value,
    fileId: decodeData.id
  };
};

const handleAreaChange = (
  _node,
  _parentNode,
  _parentData,
  _fullFormatValue,
  fullFormatValueLabels
) => {
  area.value = fullFormatValueLabels;
  setParams();
};

const historyAffectedPeopleData = ref([]);

const handleHistoryAffectedPeople = (data) => {
  historyAffectedPeopleData.value = data;
};

const handleClick = () => {
  if (!tableRequested || !requested2 || !requested1) {
    return;
  }
  router.push({
    path: "/wsxb/policy/prejudge",
    query: {
      params: aesEncrypt(JSON.stringify(params.value)),
      queryUuid: useLongParams().save(JSON.stringify(originContent))
    }
  });
};

const handleDetail = () => {
  isDetails.value = true;
};

const handleBack = () => {
  if (isDetails.value) {
    isDetails.value = false;
  } else {
    router.back();
  }
};

watch(
  () => params.value,
  () => {
    tableData.value = [];
    tableRequested.value = false;
    getPolicyHotDemand(params.value);
  },
  {
    immediate: true
  }
);
</script>

<style lang="scss" scoped>
.app-panel {
  background-color: white;
  border-radius: 15px;
}
:deep(.app-panel-body) {
  height: calc(100%);
}

.text {
  font-size: 26px;
  color: #fff;
  writing-mode: vertical-rl;
  text-orientation: upright;
}

.disabled {
  cursor: not-allowed;
  opacity: 0.9;
}

.left-panel {
  width: calc(50% - 8px);
  margin-right: 16px;
}
.right-panel {
  width: calc(50% - 8px);
}
.yp-button {
  --el-button-size: 60px;
  --el-font-size-base: 26px;
  --el-border-radius-base: 6px;
  padding: 16px 32px;
}
</style>

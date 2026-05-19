<template>
  <app-container
    useBack
    :useChannel="false"
    use-blockage-analysisMenu
    :title="['深度挖掘', '意见建议']"
  >
    <template #left>
      <app-left-panel>
        <suggest-left-content
          ref="leftRef"
          :params="params1"
        ></suggest-left-content>
      </app-left-panel>
    </template>
    <template #right>
      <app-right-panel>
        <app-ai></app-ai>
      </app-right-panel>
    </template>
    <template #top
      ><div class="suggest-title">
        <span class="commonTitle" :title="contents.commonTitle">{{
          contents.commonTitle
        }}</span>
        <el-popover placement="bottom" :width="400" trigger="hover">
          <template #reference>
            <img src="@/assets/images/questionMark2.png" />
          </template>
          <div class="overflow-div">
            {{ contents?.suggestions || contents?.content }}
          </div>
        </el-popover>
      </div>
    </template>
    <main class="flex flex-col h-full overflow-hidden">
      <conditionTab
        :params="params2"
        :custom="false"
        @change="setParams"
        @get-report="getReport"
        :report-disabled="total === 0"
        :download-disabled="
          total === 0 || !hasMenuPerm(moduleList.srfx.yjjy.download)
        "
      ></conditionTab>
      <section class="h-full overflow-hidden">
        <wjhList :params="params" @get-list="getAllList"></wjhList>
      </section>
    </main>
    <report-dialog
      v-model="reportVisible"
      :params="params"
      :data="reportData"
      :type="reportType"
    />
  </app-container>
</template>

<script setup>
import { ref, onMounted, computed } from "vue";
import suggestLeftContent from "./suggestLeftContent.vue";
import conditionTab from "./conditionTab.vue";
import wjhList from "./wjhList.vue";
import { aesDecrypt } from "@/utils/safety.js";
import { useRoute } from "vue-router";
import { cloneDeep } from "lodash";
import ReportDialog from "./reportDialog.vue";
import { pageList, pageGroup } from "@/api/yjjy";
import { hasMenuPerm } from "@/utils/perm";
import { moduleList } from "@/utils";

defineOptions({
  name: "SuggestGroupDetail"
});

const route = useRoute();
const leftRef = ref();
const reportVisible = ref(false);
const reportData = ref({});
const reportType = ref(0);

const queryRoute = JSON.parse(aesDecrypt(route.query.data));

const contents = ref({});

//会被覆盖
const params = ref({
  startTime: queryRoute.startTime,
  endTime: queryRoute.endTime,
  labels: cloneDeep(queryRoute.labels),
  orderKey: queryRoute?.orderKey || "sql",
  orderType: queryRoute?.orderType || "desc",
  subKey: queryRoute?.subKey
});

//完全依赖 params
const params1 = computed(() => {
  if (Object.keys(params).length) {
    return {
      startTime: params.value.startTime,
      endTime: params.value.endTime,
      labels: params.value.labels
    };
  }
  return {};
});

//只赋值一次
const params2 = ref({
  startTime: queryRoute.startTime,
  endTime: queryRoute.endTime,
  labels: cloneDeep(queryRoute.labels),
  orderKey: queryRoute?.orderKey || "sql",
  orderType: queryRoute?.orderType || "desc",
  subKey: queryRoute?.subKey
});

const setParams = ({ data }) => {
  params.value = {
    startTime: data.startTime,
    endTime: data.endTime,
    labels: cloneDeep(data.labels),
    orderKey: data?.orderKey || "sql",
    orderType: data?.orderType || "desc",
    subKey: data?.subKey
  };
};

const total = ref(0);

const getData = async () => {
  const { overviewData, sourceData, trendData } = leftRef.value.getData();
  const p = Object.assign({}, params.value, {
    pageNum: 1,
    pageSize: 10
  });
  const { data: wjhData } = await pageList(p);
  const { data: jhData } = await pageGroup(p);
  const tData = trendData.length ? trendData[0]?.data : [];
  return {
    overviewData,
    sourceData,
    trendData: tData,
    wjhData: wjhData.data,
    jhData: jhData.data
  };
};

const getAllList = (value) => {
  total.value = value;
};

const getReport = async (type) => {
  reportData.value = await getData();
  reportVisible.value = true;
  reportType.value = type;
};

onMounted(() => {
  const content = JSON.parse(aesDecrypt(route.query.content));
  contents.value = content;
});
</script>

<style lang="scss" scoped>
.suggest-title {
  height: 35px;
  font-size: 26px;
  font-weight: 700;
  color: #000000;
  display: flex;
  justify-content: center;
  max-width: 1000px;
  span {
    line-height: 30px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .commonTitle {
    flex: 1;
    margin-right: 10px;
  }
  img {
    width: 28px;
    height: 28px;
  }
}

.overflow-div {
  max-height: 400px;
  overflow: auto;
}
</style>

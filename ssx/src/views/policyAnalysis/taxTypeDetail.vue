<template>
  <app-container
    use-collapse
    use-back
    :use-channel="false"
    :title="['深度挖掘', '政策专题（一策式）']"
    :split-width="active === 0 ? 10000 : 1440"
  >
    <template #right>
      <app-right-panel>
        <app-ai v-if="!isHotAnalysis" />
        <HotAnalysisList v-else @detail="handleDetail" ref="listRef" />
      </app-right-panel>
    </template>
    <div class="main">
      <app-tabs v-model="active">
        <app-tab-pane label="政策解读" :name="0">
          <PolicyInterpretation :params="params" v-if="requestedMap['0']" />
        </app-tab-pane>
        <app-tab-pane label="诉求分析" :name="1" v-if="isShow">
          <AppealAnalysis
            v-if="requestedMap['1']"
            :params="params"
            type="file"
            tabType="1"
          ></AppealAnalysis>
        </app-tab-pane>
        <app-tab-pane
          label="标签图谱"
          :name="2"
          class="zcfx-label"
          v-if="isShow"
        >
          <!-- <app-label-map
            :params="params"
            :title="params.mainTitle"
            type="zcfx"
            ref="labelMapRef"
            class="zcfx-label-map"
            v-if="requestedMap['2']"
          /> -->
          <app-label-clustering-map
            :params="params"
            :title="params.mainTitle"
            type="zcfx"
            ref="labelMapRef"
            class="zcfx-label-map"
            v-if="requestedMap['2']"
            :height="mapHeight"
          />
        </app-tab-pane>
        <app-tab-pane label="热点诉求" :name="3" v-if="isShow">
          <HotAnalysis
            :params="params"
            v-if="requestedMap['3']"
            ref="hotAnalysisRef"
            @refresh="handleRefresh"
          />
        </app-tab-pane>
      </app-tabs>
    </div>
  </app-container>
</template>

<script setup>
defineOptions({
  name: "TaxTypeDetail"
});
import { computed, ref, watch, nextTick, onMounted } from "vue";
import { useRoute } from "vue-router";
import HotAnalysis from "./hotAnalysis.vue";
import HotAnalysisList from "./hotAnalysisList.vue";
import PolicyInterpretation from "./policyInterpretation.vue";
import AppealAnalysis from "./appealAnalysis.vue";
import { aesDecrypt } from "@/utils/safety.js";
const requestedMap = ref({
  0: false,
  1: false,
  2: false
});

const listRef = ref();
const active = ref(0);
//如果是热点分析，右侧需要根据品目大小展开/收缩，且需要展示热点分析的列表
const isHotAnalysis = computed(() => active.value === 3);
const hotAnalysisRef = ref();
const labelMapRef = ref();
const mapHeight = ref(600);
//当切换到对应的tab后才 初始化tab的内容
watch(
  () => active.value,
  (val) => {
    if (!requestedMap.value[val]) {
      requestedMap.value[val] = true;
    }
    if (val === 2) {
      nextTick(() => {
        setTimeout(() => {
          labelMapRef.value.handleResize();
        }, 50);
      });
    }
  },
  {
    immediate: true
  }
);
const route = useRoute();
const query = route.query;
const queryParams = aesDecrypt(query.data);
const params = JSON.parse(queryParams);

const isShow = computed(() => {
  return params.measuresName.length != 0;
});

const handleDetail = (item) => {
  hotAnalysisRef.value.setReportDetail(item);
};

const handleRefresh = () => {
  listRef.value.refresh();
};

onMounted(() => {
  mapHeight.value = (window.innerHeight - 300) / (920 / 1100);
});
</script>
<style lang="scss" scoped>
.main {
  height: 100%;
}
.zcfx-label {
  overflow: auto;
  &-map {
    width: 920px;
    margin: 0 auto;
  }
}
</style>

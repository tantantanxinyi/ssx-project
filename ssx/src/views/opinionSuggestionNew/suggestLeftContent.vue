<template>
  <div class="h-full overflow-y-auto overflow-x-hidden">
    <main className="w-[400px] h-full">
      <section>
        <app-data-overview
          :data="overviewData"
          :empty="!overviewData.length"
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
          ref="qsRef"
        />
      </section>
      <section
        className="mt-4"
        style="height: calc(100% - 444px); min-height: 300px"
      >
        <app-panel
          title="意见来源"
          :use-bg="false"
          class="h-full"
          :empty="!tableData.length"
          :loading="suggestLoading"
        >
          <app-table :table-data="tableData" height="100%">
            <app-table-column type="index" label="排名" :width="60">
              <template #default="{ index }">
                {{ index + 1 }}
              </template>
            </app-table-column>
            <app-table-column
              prop="name"
              label="问题来源"
              show-overflow-tooltip
            >
              <template #default="{ row }">
                {{ row.name }}
              </template>
            </app-table-column>
            <app-table-column prop="suggestionCount" label="意见数" :width="80">
              <template #default="{ row }">
                {{ row.suggestionCount }}
              </template>
            </app-table-column>
            <app-table-column
              prop="countRingValue"
              label="环比"
              show-overflow-tooltip
              :width="100"
            >
              <template #default="{ row }">
                {{ row.countRingValue }}
              </template>
            </app-table-column>
          </app-table>
        </app-panel>
      </section>
    </main>
  </div>
</template>

<script setup>
import { ref, toRefs, watch } from "vue";
import appDataOverview from "@/components/app-data-overview/index.vue";
import Qs from "@/views/components/qs.vue";
import { suggestionTypes, suggestionColorMap } from "@/utils/common";
import { suggestionsSource, dataPreviewTotal, trendChart } from "@/api/yjjy";

const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  }
});

const { params } = toRefs(props);
const overviewData = ref([]);
const overviewLoading = ref(false);
const tableData = ref([]);
const suggestLoading = ref(false);
const qsRef = ref();

const getSuggestResources = (value) => {
  suggestLoading.value = true;
  suggestionsSource(value).then((res) => {
    tableData.value = res.data;
    suggestLoading.value = false;
  });
};

const getDataPreviewTotal = (value) => {
  overviewLoading.value = true;
  dataPreviewTotal(value).then(({ data }) => {
    if (data) {
      overviewData.value = [
        {
          count: data.suggestionCount || "0",
          value: "意见数"
        },
        {
          count: data.solveRatio || "0%",
          value: "办结率"
        },
        {
          count: data.countRingValue || "0%",
          value: "环比"
        }
      ];
    }
    overviewLoading.value = false;
  });
};

const getData = () => {
  return {
    overviewData: overviewData.value,
    sourceData: tableData.value,
    trendData: qsRef.value.getData()
  };
};

watch(
  () => params.value,
  (newVal) => {
    getSuggestResources(newVal);
    getDataPreviewTotal(newVal);
  },
  { deep: true, immediate: true }
);

defineExpose({
  getData
});
</script>

<style lang="scss" scoped>
:deep(.app-panel-body) {
  height: calc(100% - 44px);
}
</style>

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
          title="投诉趋势"
          x-key="name"
          y-key="countInt"
          :request-fn="trendChart"
          :params="params"
          :types="complainTypes"
          :color-map="complainColorMap"
          :request-convert="requestConvert"
          ref="qsRef"
        />
      </section>

      <section
        className="mt-4"
        style="height: calc(100% - 444px); min-height: 300px"
      >
        <app-panel
          title="业务来源"
          :use-bg="false"
          class="h-full"
          :empty="!tableData.length"
          :loading="loading"
        >
          <app-table :table-data="tableData" height="100%">
            <app-table-column type="index" label="排名" :width="60">
              <template #default="{ index }">
                {{ index + 1 }}
              </template>
            </app-table-column>
            <app-table-column
              prop="name"
              label="业务来源"
              show-overflow-tooltip
            >
              <template #default="{ row }">
                {{ row.name }}
              </template>
            </app-table-column>
            <app-table-column prop="suggestionCount" label="投诉量" :width="90">
              <template #default="{ row }">
                {{ row.count }}
              </template>
            </app-table-column>
            <app-table-column
              prop="countRingValue"
              label="环比"
              show-overflow-tooltip
              :width="70"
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
import { groupSourceChannel, dataPreviewTotal, trendChart } from "@/api/tssj";
import Qs from "@/views/components/qs.vue";
import { complainTypes, complainColorMap } from "@/utils/common";
const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  }
});
const { params } = toRefs(props);

const overviewData = ref([]);

const overviewLoading = ref(false);
const loading = ref(false);
const tableData = ref([]);
const qsRef = ref();

const requestConvert = (data) => {
  let res = {};
  data.forEach((item) => {
    res[item.name] = item.subList;
  });
  return res;
};

const getDataPreviewTotal = (value) => {
  overviewLoading.value = true;
  dataPreviewTotal(value).then(({ data }) => {
    if (data) {
      overviewData.value = [
        {
          count: data.count || "0",
          value: "投诉总量"
        },
        // {
        //   count: data.satisfactionRatio || "0%",
        //   value: "满意率"
        // },
        {
          count: data.countRingValue || "0",
          value: "环比"
        }
      ];
    }
    overviewLoading.value = false;
  });
};

const getSuggestResources = (value) => {
  loading.value = true;
  groupSourceChannel(value).then((res) => {
    tableData.value = res.data;
    loading.value = false;
  });
};

const getData = () => {
  return {
    overviewData: overviewData.value,
    businessData: tableData.value,
    trendData: qsRef.value.getData()
  };
};

watch(
  () => params.value,
  (newVal) => {
    getSuggestResources(newVal);
    getDataPreviewTotal(newVal);
  },
  { deep: true }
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

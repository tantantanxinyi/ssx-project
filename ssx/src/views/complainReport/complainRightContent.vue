<template>
  <main class="flex flex-col gap-4 overflow-auto" ref="mainRef">
    <app-panel
      title="高频TOP10"
      :loading="loading"
      :empty="!gpTop10Data.length"
      loading-height="665px"
      empty-height="665px"
    >
      <template #top-right>
        <el-button
          link
          type="primary"
          :icon="Download"
          :disabled="
            !gpTop10Data.length || !hasMenuPerm(moduleList.srfx.tsjb.download)
          "
          @click="handleDownload"
          >下载全部明细数据</el-button
        >
      </template>
      <app-flat-table :data="gpTop10Data" @row-click="handleRowClick">
        <template v-slot:title="{ item }">
          <div
            :title="item.taxBusinessClassificationReason"
            class="cursor-pointer hover:text-primary"
          >
            <span :style="getStyle(item.issueType)">
              [{{ item.issueType }}]
            </span>
            [{{ item.taxBusiness }}]({{ item.taxBusinessClassificationReason }})
          </div>
        </template>
        <template v-slot:count="{ item }"> 投诉量：{{ item.count }} </template>
        <template v-slot:bh="{ item }">
          环比：<app-bhl :text="item.bh" />
        </template>
      </app-flat-table>
    </app-panel>

    <app-panel
      title="涉税业务"
      @resize="handleResize"
      :style="{
        height: '350px'
      }"
      :loading="loading2"
      loading-height="100%"
      :empty="!taxBusinessData.length"
      trigger="v-show"
    >
      <section class="h-full">
        <app-echarts-pie
          :data="taxBusinessData"
          valueKey="count"
          ref="pieRef"
          height="300px"
          :color="color"
          @click="handleClick"
        />
      </section>
    </app-panel>
  </main>
</template>

<script setup>
import { ref, watch, toRefs, onMounted, computed } from "vue";
import { Download } from "@element-plus/icons-vue";
import { top10, groupTaxBusiness, downloadList } from "@/api/tssj";
import { useRouter } from "vue-router";
import { aesEncrypt } from "@/utils/safety";
import { moduleList } from "@/utils";
import { hasMenuPerm } from "@/utils/perm";
import { ssywCode } from "@/utils/common";

const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  }
});

const { params } = toRefs(props);
const mainRef = ref();
const tableHeight = ref(0);
const loading = ref(false);
const loading2 = ref(false);

const router = useRouter();
const color = [
  "#F7413D",
  "#EF9B35",
  "#F4CD43",
  "#59C7F7",
  "#5F8BF5",
  "#3374EB",
  "#7DA2F4",
  "#C4D5F9",
  "#FFCC80"
];
const colorMap = {
  服务言行: "#3374EB",
  服务质效: "#00BBDA",
  其他侵害权益: "#8271FF",
  一般违法: "#FF4949",
  轻微举报: "#FF7D01"
};

const pieRef = ref();
const gpTop10Data = ref([]);

const taxBusinessData = ref([]);

// const chartHeight = 350;

// const chartStyle = computed(() => {
//   return {
//     height: chartHeight + "px"
//   };
// });

// const setTableHeight = () => {
//   tableHeight.value = mainRef.value.offsetHeight - chartHeight - 88 + "px";
// };

const handleResize = () => {
  //setTableHeight();
  pieRef.value.resize();
};

const getStyle = (type) => {
  return {
    color: colorMap[type]
  };
};

const getSuggestionsTop10 = () => {
  if (!params.value.labels || !params.value.labels.length) {
    gpTop10Data.value = [];
    return;
  }
  loading.value = true;
  top10(params.value).then((res) => {
    if (res.data && res.data.length) {
      gpTop10Data.value = res.data.map((item) => {
        return {
          ...item,
          count: item.countInt || 0,
          bh: item.countRingValue || "0%",
          issueType: item.issueType,
          taxBusiness: item.taxBusiness,
          taxBusinessClassificationReason: item.taxBusinessClassificationReason
        };
      });
    } else {
      gpTop10Data.value = [];
    }
    loading.value = false;
  });
};

const getTaxBusiness = () => {
  if (!params.value.labels || !params.value.labels.length) {
    taxBusinessData.value = [];
    return;
  }
  loading2.value = true;
  groupTaxBusiness(params.value).then((res) => {
    if (res.data && res.data.length) {
      taxBusinessData.value = res.data;
    } else {
      taxBusinessData.value = [];
    }
    loading2.value = false;
  });
};

const handleRowClick = (row) => {
  let newParams = Object.assign({}, params.value, row);
  const show = true;
  router.push(
    `/complainReportMain?data=${aesEncrypt(
      JSON.stringify(newParams)
    )}&show=${show}`
  );
};

const handleClick = (value) => {
  const label = {
    code: ssywCode,
    value: value.name
  };
  const newParams = Object.assign({}, params.value, {
    labels: [...params.value.labels, label]
  });
  router.push(
    `/complainReportMain?data=${aesEncrypt(JSON.stringify(newParams))}`
  );
};

const handleDownload = () => {
  downloadList("投诉举报-全部明细数据", params.value);
};

onMounted(() => {
  //setTableHeight();
});

watch(
  () => params.value,
  () => {
    getSuggestionsTop10();
    getTaxBusiness();
  },
  { deep: true }
);
</script>

<style lang="scss" scoped>
.suggestions-table {
  :deep(.el-table) {
    background-color: transparent !important;
  }
  :deep(.cell) {
    padding: 0;
  }
  :deep(.suggestions-title) {
    cursor: pointer;
    text-align: left;
  }
}

:deep(.app-panel-body) {
  height: calc(100% - 44px);
}
:deep(.el-table__row) {
  cursor: pointer;
}

.row-warpper {
  padding: 0 16px 16px;
}

.row-item {
  padding: 8px 0;
  border-bottom: 1px dashed #f1f1f1;
  &:last-child {
    border-bottom: none;
  }
  .row-text {
    line-height: 24px;
  }
}
</style>

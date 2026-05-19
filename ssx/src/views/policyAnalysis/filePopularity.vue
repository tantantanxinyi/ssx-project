<template>
  <app-panel>
    <div class="search-right">
      <app-area-popover
        class="search-right-item"
        v-model="areaCode"
        @change="handleAreaChange"
      />
    </div>
    <div class="table-warpper">
      <app-table
        ref="tableRef"
        size="large"
        use-page
        useApi
        use-loading
        :request-fn="getTaxFileListApi"
        :request-params="newParams"
        @row-click="handleClick"
        @sort-change="handleSortChange"
        :default-sort="defaultSort"
      >
        <app-table-column label="文件名称" prop="title" align="center">
          <template #default="scope">
            <div class="cursor-pointer text-left">
              <span
                class="file-status"
                :style="getStyle(scope.row.fileStatus)"
                v-if="scope.row.fileStatus"
                >【{{ scope.row.fileStatus }}】</span
              >
              {{ scope.row.title }}
            </div>
          </template></app-table-column
        >
        <app-table-column
          label="近三个月诉求量"
          prop="threeMonthCount"
          width="200"
          sortable="custom"
        ></app-table-column>
        <app-table-column
          label="近半年诉求量"
          prop="halfYearCount"
          width="200"
          sortable="custom"
        ></app-table-column>
        <app-table-column
          label="近一年诉求量"
          prop="yearCount"
          width="200"
          sortable="custom"
        ></app-table-column>
      </app-table>
    </div>
  </app-panel>
</template>

<script setup>
import { ref, watch, computed, nextTick } from "vue";
import { useRouter } from "vue-router";
import { getTaxFileListApi } from "@/api/zcfx.js";
import { aesEncrypt } from "@/utils/safety.js";
import { getArea } from "@/utils/labels";

const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  }
});

const tableRef = ref();
const startTime = ref(props.params.startTime);
const endTime = ref(props.params.endTime);
const paramsLabels = props.params.labels || [];
//通过areaCode 赋值
const area = ref(getArea(paramsLabels));
const areaCode = ref(area.value.id);

const router = useRouter();

const defaultSort = { prop: "yearCount", order: "descending" };

const orderKey = ref("yearCount");
const orderType = ref("desc");

const handleAreaChange = (node, parentInfo) => {
  area.value = {
    code: node.code,
    id: node.id,
    value: node.value,
    parentCode: parentInfo.code,
    parentName: parentInfo.name
  };
};

const newParams = computed(() => {
  return {
    startTime: startTime.value,
    endTime: endTime.value,
    orderKey: orderKey.value,
    orderType: orderType.value,
    labels: [
      {
        code: area.value.code,
        id: area.value.id,
        value: area.value.value
      },
      {
        code: "tax_type_second",
        value: props.params.taxType
      }
    ],
    parentName: area.value.parentName,
    parentCode: area.value.parentCode
  };
});

const getStyle = (status) => {
  if (!status) {
    return;
  }
  if (status === "全文有效" || status === "已修改") {
    return "color: #35569D;";
  } else if (status === "全文失效" || status === "全文废止") {
    return "color: #D43030;";
  }
};

const handleClick = (row) => {
  const { measureList: measuresName, publishTime, title: mainTitle } = row;
  const { startTime, endTime, labels, parentName, parentCode } =
    newParams.value;
  const detail = {
    startTime,
    endTime,
    labels,
    parentName,
    parentCode,
    measuresName,
    filePublishTime: publishTime,
    mainTitle
  };
  let rowData = aesEncrypt(JSON.stringify(detail));
  router.push({
    name: "TaxTypeDetail",
    query: {
      data: rowData
    }
  });
};

const handleSortChange = ({ prop, order }) => {
  orderKey.value = prop;
  orderType.value =
    order === null ? "" : order === "ascending" ? "asc" : "desc";
};

const handleQuery = () => {
  nextTick(() => {
    tableRef.value && tableRef.value.reload();
  });
};

watch(
  () => newParams.value,
  () => {
    handleQuery();
  },
  {
    deep: true,
    immediate: true
  }
);
</script>

<style lang="scss" scoped>
.app-panel {
  height: 100%;
}
:deep(.app-panel-body) {
  height: 100%;
}

.search-right {
  padding-top: 12px;
  margin-bottom: 12px;
  width: 100%;
  height: 44px;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  z-index: 9999;
  :deep(.search-right-item) {
    margin-right: 20px;
  }
}
:deep(.el-table__row) {
  cursor: pointer;
}

.file-status {
  font-size: 14px;
  margin-right: 4px;
}

.table-warpper {
  height: calc(100% - 56px);
}
</style>

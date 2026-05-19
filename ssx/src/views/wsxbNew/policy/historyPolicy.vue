<template>
  <app-panel class="h-[330px]">
    <div class="w-full title flex justify-between items-center">
      历史关联政策
      <div v-if="useDetail && tableData.length">
        <el-button type="primary" link @click="handleDetail"
          >详情画像</el-button
        >
      </div>
    </div>
    <div class="h-[260px] px-[30px] mt-4">
      <app-table
        size="large"
        ref="tableRef"
        :use-page="false"
        :use-api="useApi"
        :table-data="tableData"
        :use-loading="useApi"
        :request-fn="getPolicyRelatedFileListApi"
        :request-params="newParams"
        :layout="'prev, pager, next'"
        :default-sort="defaultSort"
        @sort-change="handleSortChange"
        @getData="handleGetData"
        @row-click="handleRowClick"
      >
        >
        <app-table-column
          prop="title"
          label="政策名称"
          show-overflow-tooltip
          align="left"
        />
        <app-table-column
          prop="publishTime"
          label="发布日期"
          width="120"
          show-overflow-tooltip
          align="center"
          sortable="custom"
        >
          <template #default="{ row }">
            {{ row.publishTime.slice(0, 11) }}
          </template>
        </app-table-column>
        <app-table-column
          prop="fileRelation"
          label="关联类型"
          width="120"
          show-overflow-tooltip
          align="center"
        />
        <app-table-column
          prop="appealNum"
          label="诉求量"
          width="120"
          show-overflow-tooltip
          align="center"
          sortable="custom"
        />
      </app-table>
    </div>
  </app-panel>
</template>

<script setup>
import { ref, watch, toRefs, nextTick, computed, onMounted } from "vue";
import { getPolicyRelatedFileListApi } from "@/api/wsxb";

const emit = defineEmits(["get-data", "sort-change", "detail"]);
const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  },
  tableData: {
    type: Array,
    default: () => []
  },
  useApi: {
    type: Boolean,
    default: true
  },
  defaultSort: {
    type: Object,
    default: () => ({ prop: "publishTime", order: "descending" })
  },
  useDetail: {
    type: Boolean,
    default: false
  }
});

const tableRef = ref();
const orderKey = ref("publishTime");
const orderType = ref("desc");
const { params } = toRefs(props);
const tableList = ref([]);
const isSorting = ref(false);

const newParams = computed(() => {
  return Object.assign({}, params.value, {
    orderKey: orderKey.value,
    orderType: orderType.value
  });
});

const handleGetData = (data) => {
  tableList.value = data;
  emit("get-data", data);
};

const handleDetail = () => {
  emit("detail");
};

const handleSortChange = ({ prop, order }) => {
  if (isSorting.value) {
    isSorting.value = false;
    return;
  }
  orderKey.value = prop;
  orderType.value =
    order === null ? "" : order === "ascending" ? "asc" : "desc";
  emit("sort-change", { prop, order });
};

const setTableSort = () => {
  if (tableRef.value && tableRef.value.$refs.tableRef) {
    const elTable = tableRef.value.$refs.tableRef;
    if (elTable && elTable.sort) {
      elTable.sort(props.defaultSort.prop, props.defaultSort.order);
    }
    if (props.useApi) {
      tableRef.value && tableRef.value.reload();
    }
  }
};

const handleRowClick = (row) => {
  if (row.fileUrl) {
    window.open(row.fileUrl, "_blank");
  }
};

const handleQuery = () => {
  nextTick(() => {
    tableRef.value && tableRef.value.reload();
  });
};

let prevSort = null;
watch(
  () => props.defaultSort,
  (newSort) => {
    if (!newSort) return;
    const sortStr = JSON.stringify(newSort);
    const prevStr = prevSort ? JSON.stringify(prevSort) : null;
    if (sortStr !== prevStr) {
      orderKey.value = newSort.prop;
      orderType.value =
        newSort.order === "ascending"
          ? "asc"
          : newSort.order === "descending"
            ? "desc"
            : "";
      setTableSort();
    }
    prevSort = { ...newSort };
  },
  { deep: true, immediate: true }
);

let prevParams = null;
watch(
  () => props.params,
  (newParams) => {
    const paramsStr = JSON.stringify(newParams);
    const prevStr = prevParams ? JSON.stringify(prevParams) : null;
    if (paramsStr !== prevStr && props.useApi) {
      nextTick(() => {
        tableRef.value && tableRef.value.reload();
      });
    }
    prevParams = { ...newParams };
  },
  { deep: true }
);

onMounted(() => {
  if (props.useApi) {
    handleQuery();
  }
});

defineExpose({
  handleQuery,
  setTableSort
});
</script>

<style lang="scss" scoped>
.title {
  padding: 20px 30px 0 20px;
  font-weight: 700;
  font-size: 18px;
}
:deep(.app-loading) {
  height: 100% !important;
}
:deep(.el-table .el-table__body-wrapper .el-table__row) {
  cursor: pointer;
}
</style>

<template>
  <div class="w-full h-full">
    <app-table
      size="large"
      ref="tableRef"
      use-page
      use-api
      use-loading
      :requestFn="requestFn"
      :request-params="searchParams"
      @row-click="handleRowClick"
      @sort-change="handleSortChange"
      :default-sort="{ prop: 'publishTime', order: 'descending' }"
    >
      <app-table-column label="政策名称" prop="title" align="left">
        <template #default="{ row }">
          <span v-html="highlighted(row.title, params.subKey)"></span>
        </template>
      </app-table-column>
      <app-table-column
        label="发布日期"
        prop="publishTime"
        align="center"
        width="240"
        sortable="custom"
        :sort-orders="['descending', 'ascending']"
      >
        <template #default="{ row }">
          {{ row.publishTime.slice(0, 10) }}
        </template>
      </app-table-column>
    </app-table>
  </div>
</template>

<script setup>
import { ref, watch, nextTick, toRefs, computed } from "vue";
import { aesEncrypt } from "@/utils/safety.js";
import { useRouter } from "vue-router";
import { highlighted } from "@/utils";
import { useLongParams } from "@/hooks/useLongParams";
const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  },
  requestFn: {
    type: Function
  }
});
const { params, requestFn } = toRefs(props);

const router = useRouter();
const tableRef = ref();
const orderType = ref("desc");

const handleRowClick = (rowValue) => {
  const id = rowValue.id;
  router.push({
    path: "/wsxb/policy/detail",
    query: {
      data: aesEncrypt(
        JSON.stringify({
          title: rowValue.title,
          id: id,
          measure2List: rowValue.measure2List,
          queryUuid: useLongParams().save(JSON.stringify(rowValue))
        })
      )
    }
  });
};

const handleSortChange = ({ order }) => {
  orderType.value =
    order === null ? "" : order === "ascending" ? "asc" : "desc";
};

const searchParams = computed(() => {
  return {
    ...params.value,
    orderType: orderType.value
  };
});

const reloadData = () => {
  nextTick(() => {
    tableRef.value.reload();
  });
};

watch(
  () => searchParams.value,
  () => {
    reloadData();
  },
  {
    deep: true,
    immediate: true
  }
);
</script>

<style lang="scss" scoped>
:deep(.el-table) {
  --el-table-row-hover-bg-color: #d9e7ff;
}
:deep(.el-table .el-table__body-wrapper .el-table__row) {
  cursor: pointer;
}
:deep(.el-table .el-table__cell) {
  padding: 14px 0;
}
</style>

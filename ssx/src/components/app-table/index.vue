<template>
  <div class="app-table" ref="tableWarpperRef" v-show="!loading || !useLoading">
    <div :style="style">
      <el-table
        :data="list"
        height="100%"
        v-bind="$attrs"
        style="width: 100%"
        ref="tableRef"
      >
        <slot></slot>
      </el-table>
    </div>
    <div class="app-page" v-if="usePage && tableData.length && showPage">
      <div class="app-page__scroll">
        <el-pagination
          :current-page="pageInfo.pageNum"
          :page-size="pageInfo.pageSize"
          :total="pageInfo.total"
          :layout="layout"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :pager-count="5"
        ></el-pagination>
      </div>
    </div>
  </div>
  <app-loading class="table-loading" v-if="useLoading && loading" />
</template>

<script setup>
import { ref, computed, watch, provide, nextTick } from "vue";
const emit = defineEmits(["getData", "pageChange"]);
const props = defineProps({
  tableData: {
    type: Array,
    default: () => []
  },
  usePage: {
    type: Boolean,
    default: false
  },
  useApi: {
    type: Boolean,
    default: false
  },
  requestFn: {
    type: Function
  },
  requestParams: {
    type: Object,
    default: () => {}
  },
  height: {
    type: [String, Number],
    default: "100%"
  },
  layout: {
    type: String,
    default: () => "total, sizes, prev, pager, next, jumper"
  },
  useLoading: {
    type: Boolean,
    default: false
  },
  showPage: {
    type: Boolean,
    default: true
  },
  pageSize: {
    type: Number,
    default: 10
  }
});
const tableRef = ref();
const tableData = ref([]);
const tableWarpperRef = ref();

const pageInfo = ref({
  pageNum: 1,
  pageSize: props.pageSize,
  total: 0
});
const loading = ref(false);

provide("pageInfo", pageInfo);

const style = computed(() => {
  let style = {
    height: props.height
  };
  if (props.usePage && props.showPage) {
    style.height = `calc(${props.height} - 60px)`;
  }
  return style;
});

const startEnd = computed(() => {
  const { pageNum, pageSize } = pageInfo.value;
  return {
    start: (pageNum - 1) * pageSize,
    end: pageNum * pageSize
  };
});

const list = computed(() => {
  if (props.usePage && !props.useApi) {
    return tableData.value.slice(startEnd.value.start, startEnd.value.end);
  } else {
    return tableData.value;
  }
});

const handleSizeChange = (val) => {
  pageInfo.value.pageNum = 1;
  pageInfo.value.pageSize = val;
  if (props.useApi) {
    fetch();
  }
};

const handleCurrentChange = (val) => {
  pageInfo.value.pageNum = val;
  if (props.useApi) {
    fetch();
  }
  emit("pageChange", pageInfo.value);
};

watch(
  () => props.tableData,
  (val) => {
    //不分页 直接 赋值 tableData
    if (!props.usePage && !props.useApi) {
      tableData.value = props.tableData;
    } else if (props.usePage && !props.useApi) {
      //要分页 且 不使用api分页   tableData的数据 前端分页
      pageInfo.value.total = val.length;
      tableData.value = props.tableData;
    }
  },
  {
    immediate: true
  }
);

const doLayout = () => {
  tableRef.value.doLayout();
};

const getInstance = () => {
  return tableRef.value;
};

const fetch = () => {
  loading.value = true;
  if (props.useApi) {
    let params = {};
    if (props.usePage) {
      params = Object.assign({}, props.requestParams, {
        pageSize: pageInfo.value.pageSize,
        pageNum: pageInfo.value.pageNum
      });
    } else {
      params = props.requestParams;
    }
    props
      .requestFn(params)
      .then((res) => {
        if (props.usePage) {
          const { data } = res;
          const { data: list, totalCount } = data;
          tableData.value = list;
          pageInfo.value.total = totalCount;
        } else {
          tableData.value = res.data;
        }
        emit("getData", tableData.value);
      })
      .finally(() => {
        loading.value = false;
      });
  }
};

const getSelectionRows = () => {
  return tableRef.value.getSelectionRows();
};

const reload = () => {
  pageInfo.value = {
    pageNum: 1,
    pageSize: props.pageSize,
    total: 0
  };
  nextTick(() => {
    fetch();
  });
};

defineExpose({
  fetch,
  reload,
  doLayout,
  getSelectionRows,
  getInstance
});
</script>

<style lang="scss" scoped>
.app-table {
  height: 100%;
  border-radius: 8px;
  overflow: hidden;
}
thead {
  background: linear-gradient(
    90deg,
    rgba(216, 230, 255, 0.1),
    #d8e6ff 51%,
    rgba(216, 230, 255, 0.1) 100%
  );
}

:deep(.el-table__header-wrapper) {
  background: linear-gradient(
    90deg,
    rgba(216, 230, 255, 0.1),
    #d8e6ff 51%,
    rgba(216, 230, 255, 0.1) 100%
  );
}

:deep(.el-table th.el-table__cell) {
  background-color: transparent;
}

:deep(.el-table tr) {
  background-color: transparent;
}

:deep(.el-table thead) {
  color: #1b2337;
}

:deep(.el-table th.el-table__cell.is-leaf) {
  border-bottom: none;
}

:deep(.el-table td.el-table__cell) {
  border-bottom: 1px dashed rgba(203, 210, 221, 0.35);
}

:deep(.el-table__row) {
  color: #1b2337;
  &:last-child {
    .el-table__cell {
      border-bottom: none;
    }
  }
}

:deep(.el-table .el-table__cell) {
  padding: 6px 0;
}

:deep(.el-table--large thead .el-table__cell) {
  font-size: 16px;
}

:deep(.el-table--large .el-table__cell) {
  padding: 12px 0;
}

:deep(.el-table__inner-wrapper::before) {
  background-color: transparent;
}

:deep(.el-table__header .el-table__cell) {
  font-weight: 500;
}

.app-page {
  height: 60px;
  flex-shrink: 0;
  width: 100%;
  box-sizing: border-box;
  padding: 0 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  &__scroll {
    display: inline-block;
    max-width: 100%;
    vertical-align: middle;
    overflow-x: auto !important;
    overflow-y: hidden !important;
  }
}

:deep(.el-pagination) {
  white-space: nowrap !important;
  flex-shrink: 0 !important;
  margin: 0 !important;
  padding: 5px 0 !important;
  width: auto !important;
}
:deep(.el-pagination > *) {
  flex-shrink: 0 !important;
  white-space: nowrap !important;
}

.table-loading {
  width: 100% !important;
  height: 100% !important;
}
</style>

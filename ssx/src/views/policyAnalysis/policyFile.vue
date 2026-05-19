<template>
  <app-panel>
    <div class="table-warpper">
      <app-loading v-if="loading" class="loading" />
      <app-table
        v-else
        ref="tableRefs"
        size="large"
        :table-data="tableData"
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
          </template>
        </app-table-column>
        <app-table-column
          label="发布时间"
          prop="publishTime"
          width="200"
          sortable="custom"
        >
          <template #default="scope">
            {{ scope.row.publishTime && scope.row.publishTime.slice(0, 10) }}
          </template>
        </app-table-column>
      </app-table>
    </div>
  </app-panel>
</template>

<script setup>
import { ref, watch, computed, nextTick } from "vue";
import { useRouter } from "vue-router";
import { getMeasureFilesApi, searchAwj } from "@/api/zcfx.js";
import { aesEncrypt } from "@/utils/safety.js";
import { useLongParams } from "@/hooks/useLongParams";
import { ElLoading } from "element-plus";
const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  }
});
const tableRefs = ref();
const loading = ref(false);
const tableData = ref([]);
const router = useRouter();
const defaultSort = ref({ prop: "publishTime", order: "descending" });
const orderKey = ref("publishTime");
const orderType = ref("desc");

const newParams = computed(() => {
  return {
    ...props.params,
    orderKey: orderKey.value,
    orderType: orderType.value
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

const configAesParams = (item, params) => {
  let param = {
    measuresName: item.measure2List ? item.measure2List : [],
    startTime: params.startTime,
    endTime: params.endTime,
    labels: params.labels,
    filePublishTime: item.publishTime,
    parentCode: params.parentCode,
    parentName: params.parentName,
    id: item.id,
    mainTitle: item.title,
    fileContent: item.content,
    fileUrl: item.fileUrl
  };
  return aesEncrypt(JSON.stringify(param));
};

const handleClick = (row) => {
  const { startTime, endTime, labels, parentName, parentCode } =
    newParams.value;
  const queryParam = {
    startTime,
    endTime,
    labels,
    parentName,
    parentCode,
    fileNameList: [row.title],
    pageNum: 1,
    pageSize: 10
  };
  let instance = ElLoading.service({ fullscreen: true, text: "数据加载中..." });
  searchAwj(queryParam)
    .then((res) => {
      const result = res.data?.data;
      if (result?.length) {
        const detail = result[0];
        const aesParams = configAesParams(detail, newParams.value);
        router.push({
          name: "FileDetails",
          query: {
            queryUuid: useLongParams().save(aesParams)
          }
        });
      }
    })
    .finally(() => {
      instance.close();
    });
};

const handleSortChange = ({ prop, order }) => {
  if (!order) {
    const newOrder =
      orderKey.value === prop
        ? orderType.value === "desc"
          ? "ascending"
          : "descending"
        : "descending";

    orderKey.value = prop;
    orderType.value = newOrder === "ascending" ? "asc" : "desc";
    defaultSort.value = { prop, order: newOrder };
    nextTick(() => {
      if (tableRefs.value && tableRefs.value.$refs?.tableRef) {
        tableRefs.value.$refs.tableRef.sort(prop, newOrder);
      }
    });
  } else {
    orderKey.value = prop;
    orderType.value = order === "ascending" ? "asc" : "desc";
    defaultSort.value = { prop, order };
  }

  tableData.value = [];
};

const handleQuery = () => {
  loading.value = true;
  tableData.value = [];
  getMeasureFilesApi(newParams.value).then((res) => {
    loading.value = false;
    tableData.value = res.data || [];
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

.loading {
  height: 100% !important;
}

.file-status {
  font-size: 14px;
  margin-right: 4px;
}

:deep(.el-table__row) {
  cursor: pointer;
}

.table-warpper {
  height: calc(100% - 56px);
}
</style>

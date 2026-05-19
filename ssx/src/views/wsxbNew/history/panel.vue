<template>
  <div class="history-item flex flex-col h-full">
    <div class="history-item-list-top">
      <div class="title">
        <span>{{ typeParmas.title }}</span>
        <el-tooltip :content="typeParmas.desc" v-if="typeParmas.desc">
          <img
            src="@/assets/images/info.png"
            alt=""
            width="18"
            height="18"
            class="ml-2"
          />
        </el-tooltip>
      </div>
      <div>
        <el-button
          type="primary"
          plain
          class="back-btn"
          @click="handleBackClick"
          v-if="type === 2"
          ><i class="back-btn-icon"></i>返回</el-button
        >
        <el-button
          :icon="Upload"
          type="primary"
          plain
          :disabled="isEmpty || !hasMenuPerm(moduleList.wsxb.asq.download)"
          @click="handleDownload('2')"
          >导出</el-button
        >
      </div>
    </div>
    <div class="px-8 flex-1 overflow-hidden">
      <app-table
        ref="tableRef"
        use-api
        use-page
        :page-size="typeParmas.pageSize ? typeParmas.pageSize : 10"
        :show-page="typeParmas.showPage"
        size="large"
        :height="typeParmas.height ? typeParmas.height : '100%'"
        use-loading
        layout="total, prev, pager, next, jumper"
        :default-sort="
          typeParmas.sortable ? { prop: 'count', order: 'descending' } : {}
        "
        :request-fn="typeParmas.api"
        :request-params="requestParams"
        @getData="handleGetTableData"
        @row-click="handleRowClick"
        @sort-change="handleSortChange"
      >
        <app-table-column label="排名" width="100" prop="ranking">
          <template #default="{ row }">
            <span class="sort-index" :class="sortCls(row.ranking)">
              {{ row.ranking }}
            </span>
          </template>
        </app-table-column>
        <app-table-column
          :prop="typeParmas.fields[0].prop"
          :label="typeParmas.fields[0].field"
          show-overflow-tooltip
          align="left"
        />
        <app-table-column
          :prop="typeParmas.fields[1].prop"
          :label="typeParmas.fields[1].field"
          width="200"
          :sortable="typeParmas.sortable"
        >
          <template #default="{ row }">
            <span class="count-index" :class="countCls(row.ranking)">
              {{ row[typeParmas.fields[1].prop] }}
            </span>
          </template>
        </app-table-column>
      </app-table>
    </div>
  </div>
</template>

<script setup>
import { computed, toRefs, ref, onMounted, watch } from "vue";
import {
  pageRiseHotDemandApi,
  pageHotDemandApi,
  downloadHotDemandListApi
} from "@/api/wsxb";
import { aesEncrypt } from "@/utils/safety";
import { Upload } from "@element-plus/icons-vue";
import { useRouter } from "vue-router";
import { useDate } from "@/hooks/useDate";
import { hasMenuPerm } from "@/utils/perm";
import { moduleList } from "@/utils";

const { nearYear } = useDate();

const router = useRouter();

const props = defineProps({
  subKey: {
    type: String,
    default: ""
  },
  startTime: {
    type: String,
    default: ""
  },
  endTime: {
    type: String,
    default: ""
  },
  labels: {
    type: Array,
    default: () => []
  },
  type: {
    type: Number,
    required: true
  },
  area: {
    type: Object,
    default: () => {}
  }
});
const emit = defineEmits(["showDetail", "hideDetail"]);
const { subKey, startTime, endTime, labels, type, area } = toRefs(props);
const tableRef = ref();
const isEmpty = ref(true);
const order = ref({
  key: "count",
  type: "desc"
});

const typeMap = {
  0: {
    title: "上升较快诉求",
    api: pageRiseHotDemandApi,
    hotType: "2",
    desc: "展示当前所选地域环比增长率大于200%的热点诉求",
    showPage: true,
    sortable: "custom",
    fields: [
      {
        field: "诉求概述",
        prop: "hotQuestion"
      },
      {
        field: "诉求量",
        prop: "count"
      }
    ]
  },
  1: {
    title: "区域集中诉求",
    api: pageHotDemandApi,
    hotType: "4",
    desc: "统计TOP50热点诉求的分布区域，展示集中于某区域50%以上的热点诉求",
    showPage: true,
    sortable: false,
    fields: [
      {
        field: "诉求概述",
        prop: "hotQuestion"
      },
      {
        field: "集中区域",
        prop: "areaName"
      }
    ]
  },
  // 2: {
  //   title: "区域集中诉求",
  //   api: pageHotDemandApi,
  //   hotType: "1",
  //   desc: "统计TOP50热点诉求的分布区域，展示集中于某区域90%以上的热点诉求",
  //   showPage: true,
  //   sortable: "custom",
  //   fields: [
  //     {
  //       field: "诉求概述",
  //       prop: "hotQuestion"
  //     },
  //     {
  //       field: "诉求量",
  //       prop: "count"
  //     }
  //   ]
  // },
  3: {
    title: "TOP10热点诉求",
    api: pageHotDemandApi,
    hotType: "5",
    desc: "诉求量最大的10个热点诉求",
    showPage: false,
    sortable: false,
    fields: [
      {
        field: "诉求概述",
        prop: "hotQuestion"
      },
      {
        field: "诉求量",
        prop: "count"
      }
    ]
  },
  4: {
    title: "意见较多诉求",
    api: pageHotDemandApi,
    hotType: "6",
    showPage: true,
    desc: "意见建议占比达到5%及以上的热点诉求",
    sortable: "custom",
    fields: [
      {
        field: "诉求概述",
        prop: "hotQuestion"
      },
      {
        field: "诉求量",
        prop: "count"
      }
    ]
  },
  5: {
    title: "长期存在诉求",
    api: pageHotDemandApi,
    hotType: "7",
    desc: "前一年内有6个月都存在的诉求",
    showPage: false,
    sortable: false,
    fields: [
      {
        field: "诉求概述",
        prop: "hotQuestion"
      },
      {
        field: "诉求量",
        prop: "count"
      }
    ]
  }
};

const typeParmas = computed(() => {
  return typeMap[type.value];
});

const timeRange = computed(() => {
  //持续热点诉求 固定取5个月前到2个月前
  return type.value !== 5 ? [startTime.value, endTime.value] : nearYear;
});

const requestParams = computed(() => {
  //let alabels = labels.value;
  // if (type.value === 2) {
  //   alabels = [...labels.value, area.value];
  // }
  const base = {
    subKey: subKey.value,
    startTime: timeRange.value[0],
    endTime: timeRange.value[1],
    labels: labels.value,
    hotType: typeParmas.value.hotType
  };
  if (order.value.key) {
    base.orderKey = order.value.key;
    base.orderType = order.value.type;
  }
  return base;
});

const sortCls = computed(() => {
  return (index) => {
    if (index === 1) {
      return "sort-first";
    } else if (index === 2) {
      return "sort-second";
    } else if (index === 3) {
      return "sort-third";
    }
    return "";
  };
});

const countCls = computed(() => {
  return (index) => {
    if (index === 1) {
      return "count-first";
    } else if (index === 2) {
      return "count-second";
    } else if (index === 3) {
      return "count-third";
    }
    return "";
  };
});

const handleDownload = () => {
  //分页的需要下载提示，不分页的top10不需要
  const showPage = typeMap[type.value].showPage;
  const limit = showPage ? "1万" : "";
  downloadHotDemandListApi(
    typeMap[type.value].title,
    requestParams.value,
    limit
  );
};

const handleGetTableData = (data) => {
  isEmpty.value = data.length === 0;
};

const handleRowClick = (row) => {
  // if (type.value === 1) {
  //   emit("showDetail", row);
  // } else {
  const { areaCode, areaName, hotId } = row;
  const query = {
    startTime: timeRange.value[0],
    endTime: timeRange.value[1],
    hotId: hotId
  };
  let labels = [];
  //区域集中诉求只传选择的地域
  // if (areaCode && areaName) {
  //   labels = areaName.split(",").map((item) => {
  //     return {
  //       code: areaCode,
  //       value: item
  //     };
  //   });
  // }
  query.labels = requestParams.value.labels.concat(labels);
  router.push({
    path: "/wsxb/history/detail",
    query: {
      params: aesEncrypt(JSON.stringify(query)),
      data: aesEncrypt(
        JSON.stringify({
          name: row.hotQuestion,
          type: type.value
        })
      )
    }
  });
  //}
};

const handleSortChange = ({ prop, order: orderType }) => {
  order.value = {
    key: prop,
    type: orderType === null ? "" : orderType === "ascending" ? "asc" : "desc"
  };
  tableRef.value.reload();
};

const handleBackClick = () => {
  emit("hideDetail");
};

onMounted(() => {
  tableRef.value.reload();
});

watch(
  () => [startTime.value, endTime.value, labels.value, subKey.value],
  () => {
    tableRef.value.reload();
  }
);
</script>

<style lang="scss" scoped>
.history-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  overflow: hidden;

  &-list-top {
    display: flex;
    justify-content: space-between;
    padding: 30px 30px 20px;
    align-items: center;
    .title {
      font-size: 18px;
      font-weight: bold;
      display: flex;
      align-items: center;
    }
  }
  .sort-index {
    display: block;
    width: 100%;
    height: 28px;
    line-height: 25px;
    text-align: center;
    &.sort-first {
      font-size: 0;
      overflow: hidden;
      background: url("@/assets/images/sort-1.png") no-repeat center center;
      background-size: 25px 28px;
    }
    &.sort-second {
      font-size: 0;
      overflow: hidden;
      background: url("@/assets/images/sort-2.png") no-repeat center center;
      background-size: 25px 28px;
    }
    &.sort-third {
      font-size: 0;
      overflow: hidden;
      background: url("@/assets/images/sort-3.png") no-repeat center center;
      background-size: 25px 28px;
    }
  }
  .count-index {
    font-size: 16px;
    &.count-first {
      font-style: italic;
      color: #f92e2a;
    }
    &.count-second {
      font-style: italic;
      color: #fb9e00;
    }
    &.count-third {
      font-style: italic;
      color: #e5d604;
    }
  }
  .back-btn {
    &-icon {
      width: 12px;
      height: 12px;
      background: url("@/assets/images/return.png") no-repeat center center;
      background-size: 100% 100%;
      margin-right: 4px;
    }
    &:hover {
      .back-btn-icon {
        background: url("@/assets/images/return_white.png") no-repeat center
          center;

        background-size: 100% 100%;
      }
    }
  }
}

:deep(.el-table) {
  --el-table-row-hover-bg-color: #d9e7ff;
}
:deep(.el-table .el-table__body-wrapper .el-table__row) {
  cursor: pointer;
}
</style>

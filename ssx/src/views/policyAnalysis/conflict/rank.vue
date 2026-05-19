<template>
  <div class="conflict-panel">
    <app-panel title="税费争议排行" title-height="32px">
      <template #top-right>
        <el-select
          v-model="conflictType"
          clearable
          @change="handleConflictTypeChange"
        >
          <el-option
            v-for="(item, index) in options"
            :label="item.label"
            :value="item.value"
            :key="index"
          />
        </el-select>
      </template>
      <app-table
        use-page
        use-api
        use-loading
        :request-fn="pageConflictApi"
        :request-params="newParams"
        ref="tableRef"
        size="large"
      >
        <app-table-column type="index" label="排名" :width="100">
          <template #default="{ index, page }">
            {{ (page.pageNum - 1) * page.pageSize + index + 1 }}
          </template>
        </app-table-column>
        <app-table-column prop="name" label="税费争议概述" align="left">
          <template #default="{ row }">
            <app-ellipsis mutil :row="2">
              <div
                class="question-desc"
                :title="row.name"
                @click="handleClick(row)"
              >
                {{ row.name }}
              </div>
            </app-ellipsis>
          </template>
        </app-table-column>
        <app-table-column prop="countInt" label="诉求量" width="100" />
      </app-table>
    </app-panel>
    <RankDetail
      v-model="visivle"
      :params="newParams"
      :row="currentRow"
      @show-report="handleShowReport"
    />
  </div>
</template>

<script setup>
import { ref, watch, onMounted, computed, nextTick } from "vue";
import { pageConflictApi, pageRelatedDemandApi } from "@/api/zcfx";
import RankDetail from "./rankDetail.vue";
const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  },
  options: {
    type: Array,
    default: () => []
  },
  topList: {
    type: Array,
    default: () => []
  },
  conflictType: {
    type: String,
    default: ""
  },
  policyFileName: {
    type: String,
    default: ""
  }
});

const tableRef = ref();
const conflictType = ref(props.conflictType);
const conflictSummary = ref("");
const emit = defineEmits(["show-report"]);

const visivle = ref(false);
const currentRow = ref({});
//const rowParams = ref({});

const newParams = computed(() => {
  return {
    ...props.params,
    conflictType: conflictType.value,
    policyFileName: props.policyFileName,
    conflictSummary: conflictSummary.value
  };
});

const init = () => {
  conflictSummary.value = "";
  nextTick(() => {
    tableRef.value && tableRef.value.reload();
  });
};

const handleClick = async (row) => {
  conflictSummary.value = row.name;
  let params = Object.assign({}, newParams.value, {
    pageSize: 3,
    pageNum: 1
    //conflictType: row.conflictType,
  });
  //有分页 data 多一层
  const { data } = await pageRelatedDemandApi(params);
  let dataRow = {
    ...row,
    relatedDemand: data.data || []
  };
  //很离谱的操作
  dataRow.policyBasis = dataRow.policyBasis
    .split(",")
    .map((item, index) => {
      return `${index + 1}.${item}\n`;
    })
    .join("");
  currentRow.value = dataRow;
  // const { pageSize, pageNum, ...otherParams } = params;
  // //newParams中的 conflictType 和 当前点击行的 conflictType 可能不一致
  // rowParams.value = {
  //   ...otherParams
  // };
  visivle.value = true;
};

const handleConflictTypeChange = () => {
  init();
};

const handleShowReport = (row) => {
  visivle.value = false;
  emit("show-report", row);
};

onMounted(() => {
  init();
});

watch(
  () => [props.params, props.conflictType, props.policyFileName],
  () => {
    conflictType.value = props.conflictType;
    init();
  },
  {
    deep: true
  }
);
</script>

<style lang="scss" scoped>
.conflict-panel {
  height: 100%;
  :deep(.app-panel) {
    height: 100%;
  }
  :deep(.app-panel-body) {
    height: calc(100% - 44px);
  }
  .question-desc {
    cursor: pointer;
    &:hover {
      color: #3374eb;
    }
  }
}
</style>

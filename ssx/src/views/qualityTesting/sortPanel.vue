<template>
  <app-panel @resize="handleRezie">
    <div class="warpper">
      <div class="options">
        <div class="options-left">
          <el-radio-group v-model="type" @change="reloadData">
            <!---element-plus < 2.6 --->
            <el-radio-button label="0">区域排名</el-radio-button>
            <el-radio-button label="1">坐席排名</el-radio-button>
          </el-radio-group>
        </div>
        <div class="options-right">
          <label>负面案例</label>
          <el-select
            v-model="negativeCaseType"
            :multiple="optionsMap.negative_case_type.isMulti"
            collapse-tags
            collapse-tags-tooltip
            clearable
            @change="reloadData"
            style="max-width: 180px"
          >
            <el-option
              v-for="(item, index) in optionsMap.negative_case_type.list"
              :key="index"
              :value="item.value"
              :label="item.label"
            />
          </el-select>
        </div>
        <el-button
          class="ml-3"
          :disabled="
            !tableData.length || !hasMenuPerm(moduleList.srfx.fmal.download)
          "
          @click="handleExport"
          >导出</el-button
        >
        <el-button class="ml-3" v-if="drillList.length > 1" @click="handleBack"
          >返回</el-button
        >
      </div>
      <div class="content">
        <app-table
          size="large"
          ref="tableRef"
          use-api
          use-page
          :page-size="5"
          :request-fn="type === '0' ? groupAreaApi : groupSeatsApi"
          :request-params="requestParams"
          @sort-change="handleSortChange"
          use-loading
          layout="total, prev, pager, next, jumper"
          :default-sort="{ prop: 'ratio', order: 'descending' }"
          @getData="handleGetTableData"
        >
          <app-table-column
            label="序号"
            prop="ranking"
            width="70"
          ></app-table-column>
          <app-table-column
            :label="type === '0' ? '区域' : '坐席人员工号'"
            :min-width="130"
            prop="name"
            show-overflow-tooltip
          >
            <template #default="{ row }">
              <div v-if="type === '0'">
                <div
                  v-if="isCanDrill(row.areaCode) && row.name !== '未知'"
                  class="cursor-pointer text-primary"
                  @click="handleAreaClick(row)"
                >
                  {{ row.name }}
                </div>
                <div v-else>
                  {{ row.name }}
                </div>
              </div>
              <app-ellipsis
                v-else
                :mutil="false"
                class="cursor-pointer text-primary"
                @click="handleSeatStaffNumber(row.name)"
              >
                {{ row.name }}
              </app-ellipsis>
            </template>
          </app-table-column>
          <app-table-column
            label="诉求量"
            sortable="custom"
            prop="totalCount"
            :min-width="100"
          ></app-table-column>
          <app-table-column
            label="违规量"
            sortable="custom"
            prop="count"
            :min-width="100"
          ></app-table-column>
          <app-table-column
            label="违规率"
            sortable="custom"
            prop="ratio"
            width="120"
          ></app-table-column>
        </app-table>
      </div>
    </div>
  </app-panel>
</template>

<script setup>
import { ref, computed, nextTick, watch } from "vue";
import {
  groupSeatsApi,
  groupAreaApi,
  downloadAreaApi,
  downloadSeatsApi
} from "@/api/znzj";
import { convertToNewArea } from "@/hooks/useArea";
import { moduleList } from "@/utils";
import { hasMenuPerm } from "@/utils/perm.js";
const props = defineProps({
  params: {
    type: Object,
    required: true
  },
  optionsMap: {
    type: Object,
    required: true
  },
  areaId: {
    type: [String, Number]
  }
});
const emit = defineEmits(["getSeatNumber", "getDrillArea"]);
const type = ref("0");
const negativeCaseType = ref("");
const orderKey = ref("ratio");
const orderType = ref("desc");
const tableRef = ref();
const tableData = ref([]);
const drillList = ref([]);

const isCanDrill = (id) => {
  return !drillList.value.includes(id);
};

const handleAreaClick = (row) => {
  drillList.value.push(row.areaCode);
  emit("getDrillArea", convertToNewArea([{ id: row.areaCode }]));
};

const handleBack = () => {
  drillList.value.splice(drillList.value.length - 1, 1);
  emit(
    "getDrillArea",
    convertToNewArea([{ id: drillList.value.slice(-1)[0] }])
  );
};

const handleRezie = () => {
  tableRef.value && tableRef.value.doLayout();
};

const requestParams = computed(() => {
  return {
    ...props.params,
    orderKey: orderKey.value,
    orderType: orderType.value,
    negativeCaseType: negativeCaseType.value || []
  };
});

const reloadData = () => {
  tableData.value = [];
  //每次都 需要 重置 页码  所以用reload 而不是 fetch
  //nextTick 是因为 下拉框和 排序 会有延迟
  nextTick(() => {
    tableRef.value.reload();
  });
};

const handleSeatStaffNumber = (number) => {
  emit("getSeatNumber", number);
};

const handleExport = () => {
  if (type.value === "0") {
    downloadAreaApi("区域排名", requestParams.value);
  } else {
    downloadSeatsApi("坐席排名", requestParams.value);
  }
};

const handleSortChange = ({ prop, order }) => {
  orderKey.value = prop;
  orderType.value =
    order === null ? "" : order === "ascending" ? "asc" : "desc";
  reloadData();
};

const handleGetTableData = (data) => {
  tableData.value = data;
};

watch(
  () => props.params,
  () => {
    reloadData();
  },
  {
    deep: true,
    immediate: true
  }
);

watch(
  () => props.areaId,
  () => {
    drillList.value = [props.areaId.toString()];
  },
  { immediate: true }
);
</script>

<style lang="scss" scoped>
.warpper {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  .options {
    display: flex;
    margin-bottom: 20px;
    &-left {
      flex: 1;
    }
    &-right {
      flex-shrink: 0;
      label {
        margin-right: 10px;
      }
    }
  }
  .active {
    color: #409eff;
    cursor: pointer;
  }
  .content {
    flex: 1;
    overflow: hidden;
    // :deep(.app-page) {
    //   overflow: auto;
    //   position: relative;
    // }
    // :deep(.el-pagination) {
    //   position: absolute;
    //   right: 0;
    //   bottom: 0;
    //   left: 0;
    //   top: 0;
    //   margin: auto;
    //   width: fit-content;
    // }
  }
}
</style>

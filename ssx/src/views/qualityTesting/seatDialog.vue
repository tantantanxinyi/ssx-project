<template>
  <app-dialog
    v-bind="$attrs"
    :use-padding="false"
    width="1000px"
    @open="handleOpened"
    :z-index="9999"
    destroy-on-close
    append-to-body
    :close-on-click-modal="false"
  >
    <div class="seat-list">
      <div class="search">
        <el-form style="width: 300px">
          <el-form-item label="坐席人员工号">
            <el-input clearable v-model="seatStaffNumber" />
          </el-form-item>
        </el-form>
        <div class="search-btns">
          <el-button type="primary" @click="handleQuery">查询</el-button>
          <el-button type="primary" plain @click="handleRest">重置</el-button>
          <el-button
            type="primary"
            plain
            @click="handleExport"
            :disabled="
              !tableData.length || !hasMenuPerm(moduleList.srfx.fmal.download)
            "
            >导出</el-button
          >
        </div>
      </div>
      <div class="seat-list-core">
        <app-table
          use-api
          use-page
          :request-fn="pageIllegalSeatsApi"
          use-loading
          :request-params="requestParams"
          ref="tableRef"
          size="large"
          :default-sort="{ prop: 'illegalCount', order: 'descending' }"
          @sort-change="handleSortChange"
          @get-data="handleGetData"
        >
          <app-table-column prop="name" label="坐席人员工号" />

          <app-table-column
            prop="totalCount"
            label="咨询总量"
            sortable="custom"
          />
          <app-table-column
            prop="illegalCount"
            label="违规总量"
            sortable="custom"
          />
          <app-table-column
            prop="illegalRatio"
            label="违规率"
            sortable="custom"
          />
          <app-table-column prop="ringRatio" label="环比" />
          <app-table-column label="操作">
            <template #default="{ row }">
              <el-button
                type="primary"
                size="small"
                :disabled="current && current === row.name"
                @click="handleSelect(row)"
                >切换</el-button
              >
            </template>
          </app-table-column>
        </app-table>
      </div>
    </div>
  </app-dialog>
</template>

<script setup>
import { computed, ref } from "vue";
import { pageIllegalSeatsApi, downloadIllegalSeatsApi } from "@/api/znzj";
import { moduleList } from "@/utils";
import { hasMenuPerm } from "@/utils/perm";
const props = defineProps({
  params: {
    type: Object,
    required: true
  },
  current: {
    type: String,
    default: ""
  }
});
const tableRef = ref();
const seatStaffNumber = ref("");
const orderKey = ref("illegalCount");
const orderType = ref("desc");
const tableData = ref([]);

const emit = defineEmits(["selected"]);

const requestParams = computed(() => {
  return {
    ...props.params,
    orderKey: orderKey.value,
    orderType: orderType.value,
    seatStaffNumber: seatStaffNumber.value ? [seatStaffNumber.value] : []
  };
});

const handleOpened = () => {
  handleRest();
  handleQuery();
};

const handleQuery = () => {
  tableRef.value?.reload();
};

const handleRest = () => {
  seatStaffNumber.value = "";
  tableData.value = [];
};

const handleExport = () => {
  downloadIllegalSeatsApi("坐席违规情况", requestParams.value);
};

const handleSelect = (item) => {
  emit("selected", item);
};

const handleGetData = (data) => {
  tableData.value = data;
};

const handleSortChange = ({ prop, order }) => {
  orderKey.value = prop;
  orderType.value =
    order === null ? "" : order === "ascending" ? "asc" : "desc";
  handleQuery();
};
</script>

<style lang="scss" scoped>
.seat-list {
  height: 650px;
  width: 100%;
  display: flex;
  flex-direction: column;
  .search {
    display: flex;
    height: 50px;
    overflow: hidden;
    &-btns {
      flex: 1;
      margin-left: 20px;
    }
    .el-form {
      flex-shrink: 0;
    }
  }
  &-core {
    flex: 1;
  }
}
</style>

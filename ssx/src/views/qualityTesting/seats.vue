<template>
  <app-container
    use-back
    :use-channel="false"
    use-blockage-analysisMenu
    :title="['深度挖掘', '智能质检']"
    ><template #left></template>
    <div class="seats">
      <div class="seats-top">
        <el-form>
          <el-form-item label="坐席人员工号" name="seatStaffNumber">
            <el-select
              v-model="formData.seatStaffNumber"
              clearable
              multiple
              collapse-tags
              collapse-tags-tooltip
            >
              <el-option
                v-for="item in options"
                :label="item"
                :value="item"
                :key="item"
              />
            </el-select>
          </el-form-item>
        </el-form>
        <el-button type="primary" @click="reloadData">查询</el-button>
        <el-button @click="handleRest">重置</el-button>
        <el-button
          @click="handleExport"
          :disabled="!hasMenuPerm(moduleList.srfx.fmal.download)"
          >导出</el-button
        >
      </div>
      <div class="seats-center overflow-hidden">
        <app-table
          size="large"
          ref="tableRef"
          use-api
          use-page
          use-loading
          :default-sort="defaultSort"
          :request-fn="seatsDetailListApi"
          :request-params="requestParams"
          @sort-change="handleSortChange"
        >
          <app-table-column
            label="坐席人员工号"
            prop="seatStaffNumber"
            min-width="120"
          >
            <template #default="{ row }">
              <span
                class="text-primary cursor-pointer"
                @click="handleRowClick(row)"
                >{{ row.seatStaffNumber }}</span
              >
            </template>
          </app-table-column>
          <app-table-column label="服务言行类">
            <app-table-column
              label="服务用语不规范"
              sortable="custom"
              prop="wordCount"
              min-width="160"
            ></app-table-column>
            <app-table-column
              label="服务态度冷漠"
              sortable="custom"
              prop="attitudeCount"
              min-width="140"
            ></app-table-column>
            <app-table-column
              label="合计"
              sortable="custom"
              prop="deedsCount"
              min-width="140"
            ></app-table-column>
          </app-table-column>
          <app-table-column label="服务质效类">
            <app-table-column
              label="政策答复不准确"
              sortable="custom"
              prop="replyCount"
              min-width="160"
            ></app-table-column>
            <app-table-column
              label="操作指导不准确"
              sortable="custom"
              prop="guideCount"
              min-width="160"
            ></app-table-column>
            <app-table-column
              label="拒绝纳税人合理互动请求"
              sortable="custom"
              prop="refuseCount"
              min-width="150"
            ></app-table-column>
            <app-table-column
              label="答复速度慢，纳税人多次催促或等待过久自行退出会话"
              sortable="custom"
              prop="slowCount"
              min-width="220"
            ></app-table-column>
            <app-table-column
              label="问办分离，把征纳互动作为咨询渠道运营"
              sortable="custom"
              prop="splitCount"
              min-width="180"
            ></app-table-column>
            <app-table-column
              label="合计"
              sortable="custom"
              prop="qualityCount"
              min-width="140"
            ></app-table-column>
          </app-table-column>
        </app-table>
      </div>
    </div>
  </app-container>
</template>

<script setup>
import { computed, onMounted, ref, nextTick } from "vue";
import { aesDecrypt, aesEncrypt } from "@/utils/safety";
import {
  listSeatsApi,
  seatsDetailListApi,
  downloadSeatsDetailApi
} from "@/api/znzj";
import { useRoute, useRouter } from "vue-router";
import { moduleList } from "@/utils";
import { hasMenuPerm } from "@/utils/perm";
defineOptions({
  name: "Seats"
});
const route = useRoute();
const router = useRouter();
const routeParams = JSON.parse(aesDecrypt(route.query.queryParams));
const orderKey = ref("deedsCount");
const orderType = ref("desc");
const options = ref([]);
const formData = ref({
  seatStaffNumber: []
});
const tableRef = ref();
const { areaLabels, startTime, endTime, negativeCaseType } = routeParams.params;

const isOnlyQuality =
  negativeCaseType.length === 1 && negativeCaseType[0] === "服务质效类";

const defaultSort = computed(() => {
  // if (
  //   !negativeCaseType.length ||
  //   (negativeCaseType.length === 1 && negativeCaseType[0] === "服务言行类")
  // ) {
  //   return { prop: "deedsCount", order: "descending" };
  // } else
  if (isOnlyQuality) {
    return { prop: "qualityCount", order: "descending" };
  }
  return { prop: "deedsCount", order: "descending" };
});

const init = () => {
  if (isOnlyQuality) {
    orderKey.value = "qualityCount";
    orderType.value = "desc";
  }
  listSeatsApi({
    areaLabels,
    startTime,
    endTime,
    negativeCaseType
  }).then((res) => {
    options.value = res.data;
  });
};

const handleRowClick = (row) => {
  router.push({
    name: "SessionListPage",
    query: {
      queryParams: aesEncrypt(
        JSON.stringify({
          ...routeParams.params,
          seatStaffNumber: row.seatStaffNumber
        })
      )
    }
  });
};

const requestParams = computed(() => {
  let params = {
    orderKey: orderKey.value,
    orderType: orderType.value
  };
  //如果没选  seat 会是空字符串
  params.seatStaffNumber = formData.value.seatStaffNumber
    ? formData.value.seatStaffNumber
    : [];
  //routeParams 里面有 order  用params覆盖
  return Object.assign({}, routeParams.params, params);
});

const handleSortChange = ({ prop, order }) => {
  orderKey.value = prop;
  orderType.value =
    order === null ? "" : order === "ascending" ? "asc" : "desc";
  reloadData();
};

const handleRest = () => {
  formData.value = {
    seatStaffNumber: []
  };
};

const handleExport = () => {
  downloadSeatsDetailApi("违规坐席详情", requestParams.value);
};

const reloadData = () => {
  nextTick(() => {
    tableRef.value.reload();
  });
};

onMounted(() => {
  init();
  reloadData();
});
</script>

<style lang="scss" scoped>
.seats {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: auto;
  &-top {
    flex-shrink: 0;
    display: flex;
    :deep(.el-form) {
      margin-right: 20px;
    }
  }
}
</style>

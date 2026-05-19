<template>
  <div class="session-list use-scrollbar">
    <div class="session-list-top">
      <div class="session-list-top-left">
        <el-form label-width="100px" v-model="formData">
          <el-row>
            <el-col :span="5">
              <el-form-item label="诉求来源渠道" name="demandSourceChannel">
                <el-select
                  v-model="formData.demandSourceChannel"
                  :multiple="optionsMap.demand_source_channel.isMulti"
                  collapse-tags
                  collapse-tags-tooltip
                  clearable
                >
                  <el-option
                    v-for="(item, index) in optionsMap.demand_source_channel
                      .list"
                    :key="index"
                    :value="item.value"
                    :label="item.label"
                  />
                </el-select>
              </el-form-item>
            </el-col>

            <el-col :span="5">
              <el-form-item label="业务事项" name="businessItemFirst">
                <el-select
                  v-model="formData.businessItemFirst"
                  :multiple="optionsMap.business_item_first.isMulti"
                  collapse-tags
                  collapse-tags-tooltip
                  clearable
                >
                  <el-option
                    v-for="(item, index) in optionsMap.business_item_first.list"
                    :key="index"
                    :value="item.value"
                    :label="item.label"
                  />
                </el-select>
              </el-form-item>
            </el-col>

            <el-col :span="5">
              <el-form-item label="税费种类" name="taxTypeSecond">
                <el-select
                  v-model="formData.taxTypeSecond"
                  :multiple="optionsMap.tax_type_second.isMulti"
                  collapse-tags
                  collapse-tags-tooltip
                  clearable
                >
                  <el-option
                    v-for="(item, index) in optionsMap.tax_type_second.list"
                    :key="index"
                    :value="item.value"
                    :label="item.label"
                  />
                </el-select>
              </el-form-item>
            </el-col>

            <el-col :span="5"
              ><el-form-item label="坐席人员工号" name="seatStaffNumber">
                <el-input
                  v-model="formData.seatStaffNumber"
                  maxlength="20"
                  clearable
                  :disabled="getDisabled"
                />
              </el-form-item>
            </el-col>

            <el-col :span="4">
              <el-form-item label="诉求ID" name="requestId">
                <el-input
                  v-model="formData.requestId"
                  maxlength="50"
                  clearable
                />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="5">
              <el-form-item
                label="负面案例　(大模型预判)"
                name="negativeCasePrediction"
              >
                <el-select
                  v-model="formData.negativeCasePrediction"
                  :multiple="optionsMap.negative_case_name.isMulti"
                  collapse-tags
                  collapse-tags-tooltip
                  clearable
                >
                  <el-option
                    v-for="(item, index) in optionsMap.negative_case_name.list"
                    :key="index"
                    :value="item.value"
                    :label="item.label"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="5">
              <el-form-item
                label="负面案例　(人工审核)"
                name="negativeCaseReview"
              >
                <el-select
                  v-model="formData.negativeCaseReview"
                  :multiple="optionsMap.negative_case_name.isMulti"
                  collapse-tags
                  collapse-tags-tooltip
                  clearable
                >
                  <el-option
                    v-for="(item, index) in optionsMap.negative_case_name.list"
                    :key="index"
                    :value="item.value"
                    :label="item.label"
                  />
                </el-select>
              </el-form-item>
            </el-col>

            <el-col :span="5">
              <el-form-item label="人工审核状态" name="manualReviewStatus">
                <el-select
                  v-model="formData.manualReviewStatus"
                  :multiple="optionsMap.manual_review_status.isMulti"
                  collapse-tags
                  collapse-tags-tooltip
                  clearable
                >
                  <el-option
                    v-for="(item, index) in optionsMap.manual_review_status
                      .list"
                    :key="index"
                    :value="item.value"
                    :label="item.label"
                  />
                </el-select> </el-form-item
            ></el-col>
            <el-col :span="5"
              ><el-form-item label="关键词" name="subKey">
                <el-input
                  v-model="formData.subKey"
                  maxlength="20"
                  clearable
                /> </el-form-item
            ></el-col>
          </el-row>
        </el-form>
      </div>
      <div class="session-list-top-right">
        <el-button type="primary" @click="handleQuery">查询</el-button>
        <el-button type="primary" plain @click="handleRest">重置</el-button>
        <el-button
          type="primary"
          plain
          @click="handleExport"
          :disabled="
            !data.length || !hasMenuPerm(moduleList.srfx.fmal.download)
          "
          >导出</el-button
        >
      </div>
    </div>
    <div class="session-list-bottom overflow-hidden">
      <app-table
        use-api
        use-page
        use-loading
        :request-fn="pageIllegalDialogApi"
        :request-params="queryData"
        ref="tableRef"
        size="large"
        border
        @getData="getData"
      >
        <app-table-column label="诉求ID" prop="requestId" width="240">
          <template #default="{ row }">
            <div class="flex items-center">
              <el-button
                type="primary"
                text="text"
                @click="handleClick(row)"
                :title="row.requestId"
              >
                {{
                  row.requestId && row.requestId.length > 20
                    ? row.requestId.substr(0, 20) + "..."
                    : row.requestId
                }}
              </el-button>
              <el-icon
                class="cursor-pointer hover:text-primary"
                @click="handleCopy(row.requestId)"
                ><CopyDocument
              /></el-icon>
            </div>
          </template>
        </app-table-column>
        <app-table-column
          label="诉求来源渠道"
          prop="demandSourceChannel"
          width="150"
        ></app-table-column>
        <app-table-column
          label="业务事项"
          prop="businessItemFirst"
          width="200"
          show-overflow-tooltip
        ></app-table-column>
        <app-table-column
          label="税费种类"
          prop="taxTypeSecond"
          show-overflow-tooltip
          width="150"
        ></app-table-column>
        <app-table-column
          label="坐席人员工号"
          prop="seatStaffNumber"
          width="200"
        ></app-table-column>
        <app-table-column
          label="负面案例(大模型预判)"
          prop="negativeCasePrediction"
          show-overflow-tooltip
          min-width="200"
        ></app-table-column>
        <app-table-column
          label="负面案例(人工审核)"
          prop="negativeCaseReview"
          min-width="180"
          show-overflow-tooltip
        ></app-table-column>
        <app-table-column
          label="人工审核状态"
          width="150"
          prop="manualReviewStatus"
        ></app-table-column>
      </app-table>
    </div>
  </div>
</template>
<script setup>
import { computed, nextTick, ref, watch, onActivated } from "vue";
import { pageIllegalDialogApi, downloadIllegalDialogApi } from "@/api/znzj";
import { cloneDeep } from "lodash";
import { useRouter } from "vue-router";
import { aesEncrypt } from "@/utils/safety";
import { ElMessage } from "element-plus";
import { moduleList, copyText } from "@/utils";
import { hasMenuPerm } from "@/utils/perm.js";

const router = useRouter();
const props = defineProps({
  params: {
    type: Object,
    required: true
  },
  optionsMap: {
    type: Object,
    required: true
  }
});

const tableRef = ref();
const data = ref([]);
const baseFormData = {
  subKey: "",
  seatStaffNumber: props.params.seatStaffNumber || "",
  demandSourceChannel: [],
  businessItemFirst: [],
  taxTypeSecond: [],
  negativeCasePrediction: [],
  negativeCaseReview: [],
  manualReviewStatus: [],
  requestId: ""
};

const getDisabled = computed(() => {
  if (props.params.seatStaffNumber && props.params.seatStaffNumber.length) {
    return true;
  }
  return false;
});

const formData = ref(cloneDeep(baseFormData));

const queryData = computed(() => {
  return {
    ...props.params,
    ...{
      subKey: formData.value.subKey,
      seatStaffNumber: formData.value.seatStaffNumber
        ? [formData.value.seatStaffNumber]
        : [],
      demandSourceChannel: formData.value.demandSourceChannel || [],
      businessItemFirst: formData.value.businessItemFirst || [],
      taxTypeSecond: formData.value.taxTypeSecond || [],
      negativeCasePrediction: formData.value.negativeCasePrediction || [],
      negativeCaseReview: formData.value.negativeCaseReview || [],
      manualReviewStatus: formData.value.manualReviewStatus || [],
      requestId: formData.value.requestId
    }
  };
});

const getData = (datas) => {
  data.value = datas;
};

const handleQuery = () => {
  data.value = [];
  nextTick(() => {
    tableRef.value.reload();
  });
};

const handleRest = () => {
  formData.value = cloneDeep(baseFormData);
};

const handleExport = () => {
  downloadIllegalDialogApi("违规会话列表", queryData.value);
};

const handleClick = (row) => {
  router.push({
    name: "PeopleReview",
    query: {
      queryParams: aesEncrypt(JSON.stringify(row))
    }
  });
};

const handleCopy = async (id) => {
  if (!id) {
    return;
  }
  try {
    await copyText(id);
    ElMessage.success("复制成功");
  } catch (error) {
    ElMessage.error("复制失败");
  }
};

watch(
  () => props.params,
  () => {
    handleQuery();
  },
  {
    immediate: true,
    deep: true
  }
);

onActivated(() => {
  handleQuery();
});
</script>

<style lang="scss" scoped>
.session-list {
  height: 100%;
  overflow: auto;
  display: flex;
  flex-direction: column;
  &-top {
    height: 140px;
    display: flex;
    padding: 10px 0 30px;
    &-left {
      :deep(.el-row):last-child {
        .el-form-item {
          margin-bottom: 0;
        }
        .el-form-item__label {
          display: flex;
          line-height: 14px;
          align-items: center;
          text-align: right;
        }
      }
    }
    &-right {
      width: 260px;
      display: flex;
      justify-content: flex-end;
      align-items: flex-end;
      padding-bottom: 18px;
    }
  }
  &-bottom {
    flex: 1;
  }
  :deep(.el-table--border .el-table__inner-wrapper::after) {
    height: 0 !important;
  }
  :deep(.el-table__border-left-patch) {
    width: 0;
  }
  :deep(.el-table--border::before) {
    width: 0;
  }
}
</style>

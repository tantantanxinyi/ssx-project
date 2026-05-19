<template>
  <app-container
    use-blockage-analysisMenu
    use-back
    :use-channel="false"
    :title="['深度挖掘', '政策专题（一策式）']"
  >
    <div class="session-list">
      <div class="search-right-top">
        <app-time-popover
          class="search-right-item"
          v-model:startTime="startTime"
          v-model:endTime="endTime"
          @change="handleQuery"
        />
        <app-area-popover v-model="areaCode" @change="handleAreaChange" />
      </div>
      <div class="session-list-top">
        <div class="session-list-top-left">
          <el-form label-width="140px" v-model="formData">
            <el-row>
              <el-col :span="6">
                <el-form-item label="诉求来源渠道" name="demandSourceChannel">
                  <el-select
                    v-model="formData.demandSourceChannel"
                    :multiple="true"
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
              <el-col :span="6"
                ><el-form-item label="坐席人员工号" name="seatStaffNumber">
                  <el-input
                    v-model="formData.seatStaffNumber"
                    maxlength="20"
                    clearable
                  />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="诉求ID" name="requestId">
                  <el-input
                    v-model="formData.requestId"
                    maxlength="50"
                    clearable
                  />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="关联政策文件" name="fileName">
                  <el-input
                    v-model="formData.fileName"
                    maxlength="100"
                    clearable
                  >
                    <template
                      #prefix
                      v-if="formData.fileName && formData.fileName.length > 20"
                    >
                      <el-tooltip
                        :content="formData.fileName"
                        :disabled="
                          !formData.fileName || formData.fileName.length <= 20
                        "
                        placement="top"
                        :show-after="300"
                      >
                        <el-icon style="cursor: pointer">
                          <InfoFilled />
                        </el-icon>
                      </el-tooltip>
                    </template>
                  </el-input>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="6">
                <el-form-item
                  label="政策举措（大模型）"
                  name="modelMeasureNames"
                >
                  <el-select
                    v-model="formData.modelMeasureNames"
                    :multiple="true"
                    collapse-tags
                    collapse-tags-tooltip
                    clearable
                    filterable
                  >
                    <el-option
                      v-for="(item, index) in optionsMap.measure_list.list"
                      :key="index"
                      :value="item.value"
                      :label="item.label"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item
                  label="政策举措（人工）"
                  name="manualMeasureNames"
                >
                  <el-select
                    v-model="formData.manualMeasureNames"
                    :multiple="true"
                    collapse-tags
                    collapse-tags-tooltip
                    clearable
                    filterable
                  >
                    <el-option
                      v-for="(item, index) in optionsMap.measure_list.list"
                      :key="index"
                      :value="item.value"
                      :label="item.label"
                    />
                  </el-select>
                </el-form-item>
              </el-col>

              <el-col :span="6">
                <el-form-item label="人工审核状态" name="manualReviewStatus">
                  <el-select
                    v-model="formData.manualReviewStatus"
                    :multiple="true"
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
              <el-col :span="6">
                <el-form-item label="登记序号" name="registrationNumber">
                  <el-input
                    v-model="formData.registrationNumber"
                    maxlength="50"
                    clearable
                  />
                </el-form-item>
              </el-col>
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
            :disabled="!data.length"
            >导出</el-button
          >
        </div>
      </div>
      <div class="session-list-bottom overflow-hidden">
        <app-table
          use-api
          use-page
          use-loading
          :request-fn="pageMeasureDemandApi"
          :request-params="queryData"
          ref="tableRef"
          size="large"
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
            label="诉求时间"
            prop="serviceStartTime"
            width="180"
          ></app-table-column>
          <app-table-column
            label="登记序号"
            prop="registrationNumber"
            width="200"
            show-overflow-tooltip
          ></app-table-column>
          <app-table-column
            label="区域"
            prop="area"
            show-overflow-tooltip
            width="200"
          ></app-table-column>
          <app-table-column
            label="坐席人员工号"
            prop="seatStaffNumber"
            width="180"
          ></app-table-column>
          <app-table-column label="关联政策文件" prop="fileName" width="240">
            <template #default="{ row }">
              <el-tooltip
                :content="row.fileName && row.fileName.replace(/\n/g, '<br>')"
                placement="top"
                raw-content
              >
                {{ smartTruncate(row.fileName, 12) }}</el-tooltip
              >
            </template>
          </app-table-column>
          <app-table-column
            label="政策举措（大模型）"
            prop="modelMeasureName"
            min-width="200"
          >
            <template #default="{ row }">
              <el-tooltip
                :content="
                  row.modelMeasureName &&
                  row.modelMeasureName.replace(/\n/g, '<br>')
                "
                placement="top"
                raw-content
              >
                {{ smartTruncate(row.modelMeasureName, 10) }}</el-tooltip
              >
            </template>
          </app-table-column>
          <app-table-column
            label="政策举措（人工）"
            prop="manualMeasureName"
            min-width="200"
          >
            <template #default="{ row }">
              <el-tooltip
                :content="
                  row.manualMeasureName &&
                  row.manualMeasureName.replace(/\n/g, '<br>')
                "
                placement="top"
                raw-content
              >
                {{ smartTruncate(row.manualMeasureName, 10) }}</el-tooltip
              >
            </template>
          </app-table-column>
          <app-table-column
            label="人工审核状态"
            width="150"
            prop="manualReviewStatus"
          ></app-table-column>
        </app-table>
      </div>
    </div>
  </app-container>
</template>
<script setup>
defineOptions({
  name: "AppealNumDrill"
});
import { computed, nextTick, onActivated, onMounted, ref } from "vue";
import { cloneDeep } from "lodash";
import { aesDecrypt, aesEncrypt } from "@/utils/safety.js";
import { useLongParams } from "@/hooks/useLongParams";
import { useRoute } from "vue-router";
import { znzjLabelTreeApi } from "@/api/znzj";
import {
  getMeasureListApi,
  pageMeasureDemandApi,
  downloadMeasureDemandApi
} from "@/api/zcfx";
import {
  area_default,
  area_all_default,
  getAreaAllDefault
} from "@/utils/common";
import { ElMessage } from "element-plus";
import { useRouter } from "vue-router";
import { InfoFilled } from "@element-plus/icons-vue";
import { getChannelLabel } from "@/utils/labels";
import { defaultTimeRange } from "@/hooks/useDate";

const route = useRoute();
const router = useRouter();
const query = route.query;
const queryUuid = query.queryUuid;
const local = useLongParams().get(queryUuid);
const params = JSON.parse(aesDecrypt(local));
const getChannel = getChannelLabel();
const startTime = ref(params.startTime || defaultTimeRange().startTime);
const endTime = ref(params.endTime || defaultTimeRange().endTime);
const otherLabels = params.labels.slice(1);
const areaCode = ref(params.labels[0].id || area_default().id);
const area = ref(getAreaAllDefault(params.labels[0]) || area_all_default());
const channel = computed(() => {
  if (getChannel) {
    return [getChannel.value];
  }
  return [];
});
const baseFormData = {
  seatStaffNumber: "",
  demandSourceChannel: channel.value,
  manualReviewStatus: [],
  requestId: "",
  fileName: "",
  modelMeasureNames: [],
  manualMeasureNames: [],
  registrationNumber: ""
};
const formData = ref(cloneDeep(baseFormData));
const data = ref([]);
const tableRef = ref(null);
const optionsMap = ref({
  demand_source_channel: {
    list: [],
    isMulti: false
  }, //诉求来源渠道
  measure_list: {
    list: [],
    isMulti: false
  }, //政策举措
  manual_review_status: {
    list: [],
    isMulti: false
  } //人工审核状态
});

const queryData = computed(() => {
  const cloneFormData = cloneDeep(formData.value);
  const source = cloneFormData.demandSourceChannel;
  const sourceList = [];
  if (source && source.length) {
    source.forEach((item) => {
      sourceList.push({
        code: "demand_source_channel",
        value: item
      });
    });
  }
  let fileLists = [];
  if (params.type === "policy") {
    fileLists = params.fileList;
  } else {
    fileLists.push(params.mainTitle);
  }
  return {
    seatStaffNumber: cloneFormData.seatStaffNumber,
    manualReviewStatus: (cloneFormData.manualReviewStatus || []).join(","),
    manualMeasureNames: (cloneFormData.manualMeasureNames || []).join(","),
    modelMeasureNames: (cloneFormData.modelMeasureNames || []).join(","),
    requestId: cloneFormData.requestId,
    fileName: cloneFormData.fileName,
    labels: [...area.value, ...sourceList, ...otherLabels],
    startTime: startTime.value,
    endTime: endTime.value,
    registrationNumber: cloneFormData.registrationNumber,
    fileList: fileLists,
    type: params.tabType
  };
});

const getData = (datas) => {
  data.value = datas;
};

const smartTruncate = (text, maxLength) => {
  if (!text) {
    return "";
  }
  if (text.includes("\n")) {
    const lines = text.split("\n").filter((l) => l.trim());
    if (lines.length === 0) {
      return "";
    }
    const firstLine = lines[0];
    if (lines.length > 1) {
      return `${smartTruncate(lines[0], maxLength)}...`;
    }
    const displayText =
      firstLine.length > maxLength
        ? firstLine.substring(0, maxLength) + "..."
        : firstLine;
    return `${displayText}`;
  }
  return text.length > maxLength ? text.substring(0, maxLength) + "..." : text;
};

const getSomeOptions = () => {
  znzjLabelTreeApi().then(({ data }) => {
    let map = {};
    data.forEach((item) => {
      const { code, isMulti } = item;
      const list = (item.children || []).map((cd) => {
        return {
          value: cd.value,
          label: cd.value
        };
      });
      if (code === "demand_source_channel" || code === "manual_review_status") {
        map[code] = {
          isMulti: isMulti === 1,
          list
        };
      }
    });
    optionsMap.value.demand_source_channel = map.demand_source_channel;
    optionsMap.value.manual_review_status = map.manual_review_status;
  });
};

const getOtnerOptions = () => {
  getMeasureListApi().then(({ data }) => {
    const list = data.map((item) => {
      return {
        value: item,
        label: item
      };
    });
    optionsMap.value.measure_list = {
      isMulti: true,
      list
    };
  });
};

onMounted(() => {
  getSomeOptions();
  getOtnerOptions();
  handleQuery();
});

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
  downloadMeasureDemandApi("关联诉求列表", queryData.value);
};

const handleAreaChange = (
  _node,
  _parentNode,
  _parentData,
  _fullFormatValue,
  fullFormatValueLabels
) => {
  area.value = fullFormatValueLabels;
  handleQuery();
};

const handleClick = (row) => {
  const p = aesEncrypt(
    JSON.stringify({
      requestId: row.requestId,
      tabType: params.tabType
    })
  );
  router.push({
    name: "AppealNumDetails",
    query: {
      queryParams: p
    }
  });
};

const handleCopy = (id) => {
  if (!id) {
    return;
  }
  if (!navigator.clipboard) {
    const tempInput = document.createElement("input");
    tempInput.value = id;
    document.body.appendChild(tempInput);
    tempInput.select();
    document.execCommand("copy");
    document.body.removeChild(tempInput);
    ElMessage.success("复制成功");
    return;
  }
  navigator.clipboard
    .writeText(id)
    .then(() => {
      ElMessage.success("复制成功");
    })
    .catch(() => {
      ElMessage.error("复制失败");
    });
};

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
  .search-right-top {
    display: flex;
    justify-content: flex-end;
    :deep(.search-right-item) {
      margin-right: 20px;
    }
  }
  &-top {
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
}
</style>

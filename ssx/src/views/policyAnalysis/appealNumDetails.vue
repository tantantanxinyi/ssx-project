<template>
  <app-container
    use-back
    :use-channel="false"
    use-blockage-analysisMenu
    :title="['深度挖掘', '政策专题（一策式）']"
  >
    <template #left></template>
    <div class="manual-review">
      <div class="manual-review-tips">
        人工审核结果将自动回传至大模型训练池，优化训练模型!
      </div>
      <div class="manual-review-top">
        <div class="manual-review-top-left">
          <app-panel
            title="对话文本"
            title-height="32px"
            :loading="chatLoading"
          >
            <template #top-right>
              <div class="manual-review-top-left-item">
                共{{ totalHits }}个，第{{ keywordIndex + 1 }}个
              </div>
              <div class="manual-review-top-left-item">
                <el-button @click="prevIndex">上一个</el-button>
              </div>
              <div class="manual-review-top-left-item">
                <el-button @click="nextIndex">下一个</el-button>
              </div>
              <div class="manual-review-top-left-item">
                <el-input
                  v-model="keyword"
                  @keyup.enter="setChatKeyword"
                  clearable
                  style="width: 200px"
                />
              </div>
              <div class="manual-review-top-left-item">
                <el-button type="primary" @click="setChatKeyword"
                  >查询</el-button
                >
              </div>
            </template>
            <div class="manual-review-top-left-core">
              <app-chat
                height="100%"
                question-background="#F4F5FE"
                :chat-list="dialogList"
                :keyword="chatKeyword"
                :keyword-index="keywordIndex"
                ref="chatRef"
              />
            </div>
          </app-panel>
        </div>
        <div class="manual-review-top-right">
          <app-panel
            title="政策举措审核"
            title-height="32px"
            :loading="tableLoading"
          >
            <template #top-right>
              <el-popover :visible="visible" placement="left" :width="180">
                <div style="line-height: 30px; padding-bottom: 10px">
                  确定提交审核吗？
                </div>
                <div style="text-align: right; margin: 0">
                  <el-button size="small" text @click="visible = false"
                    >取消</el-button
                  >
                  <el-button size="small" type="primary" @click="handleReview">
                    确定
                  </el-button>
                </div>
                <template #reference>
                  <el-button type="primary" @click="visible = true"
                    >审核</el-button
                  >
                </template>
              </el-popover>
            </template>
            <div class="manual-review-top-right-core" ref="tableCoreRef">
              <app-table
                :data="filteredData"
                :max-height="maxHeight"
                size="large"
                :tooltip-options="{
                  popperClass: 'custom-popper'
                }"
              >
                <app-table-column
                  label="政策举措"
                  prop="title"
                  show-overflow-tooltip
                  align="left"
                >
                  <template #header>
                    <div class="table-header-cell">
                      <span>政策举措</span>
                      <el-popover
                        placement="bottom"
                        :width="200"
                        trigger="click"
                        v-model:visible="filterVisible"
                      >
                        <template #reference>
                          <el-icon
                            :color="nameFilterValue ? '#409eff' : '#909399'"
                            class="filter-icon"
                          >
                            <Filter />
                          </el-icon>
                        </template>
                        <div class="filter-popover">
                          <el-input
                            v-model="nameFilterValue"
                            placeholder="输入关键词搜索"
                            clearable
                            @clear="clearFilter"
                            size="small"
                            @keyup.enter="applyFilter"
                          />
                          <div class="filter-hint" v-if="isFiltering">
                            正在搜索...
                          </div>
                          <div style="margin-top: 8px; text-align: right">
                            <el-button size="small" @click="clearFilter"
                              >重置</el-button
                            >
                            <el-button
                              type="primary"
                              size="small"
                              @click="applyFilter"
                              >确定</el-button
                            >
                          </div>
                        </div>
                      </el-popover>
                    </div>
                  </template>
                  <template #default="{ row }">
                    {{ row.title }}
                  </template>
                </app-table-column>
                <app-table-column
                  label="政策举措（大模型）"
                  prop="modelMeasureName"
                  width="120"
                  ><template #default="{ row }">
                    <el-icon
                      v-if="
                        row.modelMeasureName && row.modelMeasureName.length > 0
                      "
                      ><Check
                    /></el-icon> </template
                ></app-table-column>
                <app-table-column
                  label="政策举措（人工）"
                  prop="manualMeasureName"
                  width="120"
                >
                  <template #default="{ row }">
                    <el-checkbox v-model="row.checked"></el-checkbox>
                  </template>
                </app-table-column>
                <app-table-column label="理由" prop="reviewReason" width="150">
                  <template #default="{ row }">
                    <div class="reason-cell">
                      <el-tooltip
                        effect="dark"
                        :content="row.reviewReason"
                        placement="top"
                        popper-class="custom-poppers"
                      >
                        <span class="reason-text">{{
                          row.reviewReason && row.reviewReason.length > 5
                            ? row.reviewReason.substr(0, 5) + "..."
                            : row.reviewReason
                        }}</span>
                      </el-tooltip>
                      <el-button
                        class="ml-1 edit-button"
                        size="small"
                        :icon="Edit"
                        circle
                        @click="handleReason(row)"
                      ></el-button>
                    </div>
                  </template>
                </app-table-column>
              </app-table>
            </div>
          </app-panel>
        </div>
      </div>
    </div>
    <ReasonDialog ref="reasonRef" @success="handleSuccess" />
  </app-container>
</template>

<script setup>
defineOptions({
  name: "AppealNumDetails"
});
import { nextTick, onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import { aesDecrypt } from "@/utils/safety.js";
import { listMeasureReviewApi, reviewMeasureApi } from "@/api/zcfx";
import { ElMessage } from "element-plus";
import ReasonDialog from "./reasonDialog.vue";
import { guid } from "@/utils/guid";
import { Edit, Filter } from "@element-plus/icons-vue";
import { hotQuestionDetailApi } from "@/api/rhfx";
const route = useRoute();
const query = route.query;
const { requestId, tabType } = JSON.parse(aesDecrypt(query.queryParams));
const dialogList = ref([]);
const keyword = ref("");
const keywordIndex = ref(-1);
const chatRef = ref();
const chatKeyword = ref("");
const tableCoreRef = ref();
const maxHeight = ref(0);
const totalHits = ref(0);
const visible = ref(false);
const currentId = ref("");
const reasonRef = ref();
const chatLoading = ref(false);
const tableLoading = ref(false);

const originalData = ref([]);
const filterVisible = ref(false);
const nameFilterValue = ref("");
const isFiltering = ref(false);
const filteredData = ref([]);

const applyFilter = () => {
  if (!nameFilterValue.value.trim()) {
    clearFilter();
    return;
  }
  isFiltering.value = true;
  setTimeout(() => {
    const keyword = nameFilterValue.value.trim().toLowerCase();

    filteredData.value = originalData.value.filter((item) =>
      item.title.toLowerCase().includes(keyword)
    );
    isFiltering.value = false;
    filterVisible.value = false;
  }, 100);
};

const clearFilter = () => {
  nameFilterValue.value = "";
  filteredData.value = [...originalData.value];
  isFiltering.value = false;
  filterVisible.value = false;
};

const prevIndex = () => {
  if (!totalHits.value) {
    return;
  }
  if (keywordIndex.value > 0) {
    keywordIndex.value -= 1;
  } else {
    keywordIndex.value = totalHits.value - 1;
  }
};

const handleSuccess = (data) => {
  originalData.value.forEach((item) => {
    if (item.uuid === currentId.value) {
      item.reviewReason = data.reason;
    }
  });
};

const handleReason = (row) => {
  reasonRef.value.open(row.reviewReason);
  currentId.value = row.uuid;
};

const nextIndex = () => {
  if (!totalHits.value) {
    return;
  }
  if (keywordIndex.value < totalHits.value - 1) {
    keywordIndex.value += 1;
  } else {
    keywordIndex.value = 0;
  }
};

const setChatKeyword = () => {
  keywordIndex.value = -1;
  chatKeyword.value = keyword.value;
  nextTick(() => {
    totalHits.value = chatRef.value.getHits();
    if (totalHits.value > 0) {
      keywordIndex.value = 0;
    }
  });
};

const getList = () => {
  tableLoading.value = true;
  listMeasureReviewApi(tabType, requestId).then((res) => {
    tableLoading.value = false;
    originalData.value = res.data || [];
    originalData.value.forEach((item) => {
      if (item.manualMeasureName) {
        item.checked = true;
      } else {
        item.checked = false;
      }
      item.originalChecked = item.manualMeasureName ? true : false;
      item.uuid = guid.newGUID();
    });
    filteredData.value = [...originalData.value];
  });
};

const getChat = () => {
  chatLoading.value = true;
  hotQuestionDetailApi(requestId).then((res) => {
    dialogList.value = res.data?.dialogList || [];
    chatLoading.value = false;
  });
};

const setMaxHeight = () => {
  maxHeight.value = tableCoreRef.value.offsetHeight + "px";
};

const getChangedData = () => {
  const changedItems = [];
  originalData.value.forEach((item) => {
    if (item.checked || item.modelMeasureName) {
      const { checked, uuid, title, originalChecked, ...submitItem } = item;
      let manualName = "";
      if (checked) {
        manualName = item.originalChecked ? item.manualMeasureName : item.title;
      } else {
        manualName = "";
      }
      changedItems.push({
        ...submitItem,
        requestId: requestId,
        manualMeasureName: manualName
      });
    }
  });
  if (!changedItems.length) {
    changedItems.push({
      requestId: requestId,
      modelMeasureName: "",
      manualMeasureName: "",
      reviewReason: ""
    });
  }
  return changedItems;
};

const handleReview = () => {
  visible.value = false;
  const changedData = getChangedData();
  reviewMeasureApi(tabType, {
    list: changedData
  }).then(() => {
    ElMessage.success("审核成功");
  });
};

onMounted(() => {
  getList();
  getChat();
  setMaxHeight();
});
</script>

<style lang="scss" scoped>
.manual-review {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  &-tips {
    height: 32px;
    line-height: 32px;
    color: #f00;
  }
  &-top {
    overflow: hidden;
    flex: 1;
    display: flex;
    &-left {
      height: 100%;
      width: 100%;
      flex: 1;
      :deep(.top-right) {
        display: flex;
      }
      &-item {
        margin-left: 10px;
        line-height: 32px;
        font-size: 14px;
      }
    }
    &-right {
      margin-left: 20px;
      height: 100%;
      width: 800px;
      .table-header-cell {
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .filter-popover {
        padding: 4px 0;
        .filter-hint {
          margin-top: 4px;
          font-size: 12px;
          color: #909399;
          text-align: center;
          height: 20px;
        }
      }
      .filter-icon {
        cursor: pointer;
        margin-left: 8px;
      }
    }
    &-left,
    &-right {
      :deep(.app-panel) {
        height: 100%;
        .app-panel-title {
          height: 32px;
          line-height: 32px;
          .normal-title {
            height: 32px;
            line-height: 32px;
          }
        }
        .app-panel-body {
          height: calc(100% - 54px);
        }
      }
      .reason-cell {
        display: flex;
        align-items: center;
        justify-content: space-between;
        width: 100%;
        min-height: 32px;
      }
      .reason-text {
        flex: 1;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        margin-right: 8px;
      }
      .edit-button {
        flex-shrink: 0;
      }
      &-core {
        width: 100%;
        height: 100%;
        background-color: #fff;
        border-radius: 20px;
        padding: 20px;
        overflow: auto;
      }
    }
  }
  &-bottom {
    margin-top: 20px;
    height: 150px;
  }
}
</style>

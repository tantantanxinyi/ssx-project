<template>
  <app-container
    use-back
    :use-channel="false"
    use-blockage-analysisMenu
    :title="['深度挖掘', '智能质检']"
  >
    <template #left></template>
    <div class="manual-review">
      <div class="manual-review-tips">
        人工审核结果将自动回传至大模型训练池，优化训练模型!
      </div>
      <div class="manual-review-top">
        <div class="manual-review-top-left">
          <app-panel title="对话文本" title-height="32px">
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
          <app-panel title="负面案例审核" title-height="32px">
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
                :data="tableData"
                :max-height="maxHeight"
                size="large"
                :tooltip-options="{
                  popperClass: 'custom-popper'
                }"
              >
                <app-table-column
                  label="负面案例类别"
                  prop="negativeCaseName"
                  show-overflow-tooltip
                  align="left"
                ></app-table-column>
                <app-table-column
                  label="大模型预判结果"
                  prop="modelPredictionResult"
                ></app-table-column>
                <app-table-column
                  label="大模型预判依据"
                  prop="negativeCaseBasis"
                  width="120"
                  show-overflow-tooltip
                ></app-table-column>
                <app-table-column
                  label="审核标记"
                  prop="reviewFlag"
                  width="110"
                >
                  <template #default="{ row }">
                    <el-select v-model="row.reviewFlag">
                      <el-option
                        v-for="(item, index) in optionList"
                        :key="index"
                        :label="item.label"
                        :value="item.value"
                      />
                    </el-select>
                  </template>
                </app-table-column>
                <app-table-column label="理由" prop="reviewReason" width="140">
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
      <!-- <div class="manual-review-bottom">
        <app-audio :src="src" />
      </div> -->
    </div>
    <ReasonDialog ref="reasonRef" @success="handleSuccess" />
  </app-container>
</template>

<script setup>
import { nextTick, onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import { aesDecrypt } from "@/utils/safety.js";
import { listNegativeCaseApi, reviewIllegalDialogApi } from "@/api/znzj";
import { ElMessage } from "element-plus";
import { Edit } from "@element-plus/icons-vue";
import ReasonDialog from "./reasonDialog.vue";
import { guid } from "@/utils/guid";

defineOptions({
  name: "PeopleReview"
});

const route = useRoute();
const query = route.query;
const queryParams = query.queryParams;
const params = JSON.parse(aesDecrypt(queryParams));
const { requestId, dialogList } = params;

const tableData = ref([]);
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
const optionList = [
  {
    label: "正确",
    value: "正确"
  },
  {
    label: "错误",
    value: "错误"
  }
];

const src = ref("");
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
  listNegativeCaseApi(requestId).then((res) => {
    tableData.value = res.data || [];
    tableData.value.forEach((item) => {
      item.uuid = guid.newGUID();
    });
  });
};

const handleSuccess = (data) => {
  tableData.value.forEach((item) => {
    if (item.uuid === currentId.value) {
      item.reviewReason = data.reason;
    }
  });
};

const handleReason = (row) => {
  reasonRef.value.open(row.reviewReason);
  currentId.value = row.uuid;
};

const setMaxHeight = () => {
  maxHeight.value = tableCoreRef.value.offsetHeight + "px";
};

const handleReview = () => {
  visible.value = false;
  const list = [];
  tableData.value.forEach((item) => {
    const { uuid, ...items } = item;
    list.push(items);
  });
  reviewIllegalDialogApi({
    list: list
  }).then(() => {
    ElMessage.success("审核成功");
  });
};

onMounted(() => {
  getList();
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

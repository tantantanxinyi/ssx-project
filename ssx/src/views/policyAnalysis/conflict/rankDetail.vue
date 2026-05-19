<template>
  <app-dialog
    v-bind="$attrs"
    :z-index="999"
    title="税费争议详情"
    :use-padding="false"
    border-radius="4px"
    width="1000px"
    append-to-body
  >
    <div class="rank-detail">
      <div class="rank-detail-head">
        <div class="rank-detail-head-type">
          税费争议类型：{{ row.conflictType || "全部" }}
        </div>
        <div class="rank-detail-head-btn">
          <el-dropdown
            placement="bottom"
            trigger="click"
            @command="handleCommand"
          >
            <el-button type="primary" class="report-button" plain>
              <el-icon style="margin-right: 4px">
                <Document />
              </el-icon>
              生成报告
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item
                  v-for="item in largeModelOptions"
                  :key="item.value"
                  :command="item.value"
                  >{{ item.label }}</el-dropdown-item
                >
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>
      <RankDetailOver
        title="税费争议概述"
        @click="handleDefaultClick('税费争议概述', row.name)"
        >{{ row.name }}</RankDetailOver
      >
      <RankDetailOver
        title="推理过程"
        @click="handleDefaultClick('推理过程', row.inferProcess)"
      >
        <div v-html="converToHtml(row.inferProcess)"></div
      ></RankDetailOver>
      <RankDetailOver
        title="意见建议"
        @click="handleDefaultClick('意见建议', row.workAdvice)"
      >
        <div v-html="converToHtml(row.workAdvice)"></div
      ></RankDetailOver>
      <RankDetailOver
        title="政策依据"
        @click="handleDefaultClick('政策依据', row.policyBasis)"
      >
        <div v-html="converToHtml(row.policyBasis)"></div>
      </RankDetailOver>
      <RankDetailOver
        title="相关诉求"
        @click="handleAllDemandClick('相关诉求')"
      >
        <div
          v-for="(item, index) in row.relatedDemand"
          :key="index"
          class="ellipsis related-demand-item"
          @click="handleDemandClick(item)"
        >
          <a href="javascript:;"
            >{{ index + 1 }}.{{ item.taxpayerDemandSummary }}</a
          >
        </div>
      </RankDetailOver>
    </div>
    <RankDetailMore
      v-model="moreVisible"
      :title="moreTitle"
      :html="moreHtml"
      width="800px"
      center
    />
    <RankDetailMore v-model="moreVisible2" :title="moreTitle" width="1000px">
      <div class="rank-demand-table-warpper">
        <app-table
          use-page
          use-api
          use-loading
          :request-fn="pageRelatedDemandApi"
          :request-params="params"
          ref="tableRef"
          size="large"
          height="600px"
        >
          <app-table-column
            label="序号"
            type="index"
            align="center"
            :width="80"
          />
          <app-table-column
            prop="taxpayerDemandSummary"
            label="诉求标题"
            align="left"
          >
            <template #default="{ row }">
              <div @click="handleDemandClick(row)" class="row-demand">
                {{ row.taxpayerDemandSummary }}
              </div>
            </template>
          </app-table-column>
        </app-table>
      </div>
    </RankDetailMore>

    <Chat
      v-model="chatVisible"
      :chat-list="chatList"
      :summary="summary"
      :labels="labels"
      :timeRange="timeRange"
    />
  </app-dialog>
</template>

<script setup>
import { computed, nextTick, ref } from "vue";
import { largeModelOptions } from "@/utils/common";
import { pageRelatedDemandApi } from "@/api/zcfx";
import RankDetailOver from "./rankDetailOver.vue";
import RankDetailMore from "./rankDetailMore.vue";
import Chat from "./chat.vue";

const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  },
  row: {
    type: Object,
    default: () => {}
  }
});
const emit = defineEmits(["show-report"]);
const moreTitle = ref("");
const moreHtml = ref("");
const moreVisible = ref(false);
const moreVisible2 = ref(false);
const tableRef = ref();

const chatVisible = ref(false);
const chatList = ref([]);
const summary = ref("");
const labels = ref([]);
const timeRange = ref({
  startTime: "",
  endTime: ""
});
const convert = (text) => {
  return text.replace(/\n/g, "</br>");
};

const converToHtml = computed(() => {
  return (text) => {
    return convert(text);
  };
});

const handleDefaultClick = (title, text) => {
  moreTitle.value = title;
  moreHtml.value = convert(text);
  moreVisible.value = true;
};
const handleAllDemandClick = (title) => {
  moreTitle.value = title;
  moreVisible2.value = true;
  nextTick(() => {
    tableRef.value.reload();
  });
};

const handleDemandClick = (item) => {
  chatList.value = item.dialogList;
  summary.value = item.taxpayerDemandSummary;
  let newLabels = item.labels || [];
  if (item.location) {
    labels.value = newLabels.concat([item.location]);
  } else {
    labels.value = newLabels;
  }
  timeRange.value = {
    startTime: item.serviceStartTime || "",
    endTime: item.serviceEndTime || ""
  };
  chatVisible.value = true;
};

const handleCommand = (index) => {
  showReport(index);
};

const showReport = (index) => {
  const row = {
    ...props.row,
    type: index
  };
  emit("show-report", row);
};
</script>

<style lang="scss" scoped>
.rank-detail {
  padding: 20px;
  &-head {
    display: flex;
    margin-bottom: 20px;
    &-type {
      flex: 1;
      line-height: 32px;
    }
    &-btn {
      flex: 0;
    }
    .report-button {
      .report-icon {
        display: inline-block;
        width: 14px;
        height: 14px;
        background: url("@/assets/images/report.png") no-repeat center;
        background-size: 100%;
      }
      &:hover {
        .report-icon {
          background: url("@/assets/images/report_hover.png") no-repeat center;
          background-size: 100%;
        }
      }
    }
  }
  .related-demand-item {
    width: 100%;
    a {
      color: #333;
      line-height: 24px;
      &:hover {
        color: #3374eb;
      }
    }
  }
}
.row-demand {
  cursor: pointer;
  color: #333;
  &:hover {
    color: #3374eb;
  }
}
.rank-demand-table-warpper {
  height: 600px;
  overflow: hidden;
}
</style>

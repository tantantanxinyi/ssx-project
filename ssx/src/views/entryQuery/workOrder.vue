<template>
  <div class="work-order">
    <div class="work-order-title">
      <span class="text normal-title">TOP{{ size }}聚类工单数据</span>
      <!-- <span class="btn" @click="downloadTable" v-if="download">
        <img src="@/assets/images/download.png" />
        <span>下载</span>
      </span> -->
      <el-button
        link
        type="primary"
        @click="downloadTable"
        v-if="download"
        :disabled="!hasMenuPerm(moduleList.ksfx.rdbz.download)"
        class="download-btn"
        ><img src="@/assets/images/download.png" /> <span>下载</span></el-button
      >
    </div>
    <div class="scroll">
      <div
        v-for="(item, index) in orderList"
        :key="index"
        class="item"
        @click="showDialog(item)"
      >
        <div class="confidence">
          <el-tooltip
            content="用于衡量工单诉求与热点的相关度，数值越高，说明相关度越高，取值为0~1之间。"
          >
            <el-icon><WarningFilled /></el-icon> </el-tooltip
          >相似度：{{ item.confidence }}
        </div>
        <div class="row">
          <label>登记序号</label>
          <span>{{ item.registrationNumber }}</span>
        </div>
        <div class="row">
          <label>来电号码</label>
          <span>{{ item.phone }}</span>
        </div>
        <div class="row">
          <label>受理时间</label>
          <span>{{ item.serviceStartTime }}</span>
        </div>
        <div class="row">
          <label>地　　点</label>
          <span>{{ item.location }}</span>
        </div>
        <div class="row">
          <label>诉求内容</label>
        </div>
        <div class="order-content">
          <div class="order-content-item">
            诉求：{{ item.taxpayerDemandSummary }}
          </div>
          <div
            class="order-content-item"
            :title="'回复：' + item.taxpayerDemandSummaryReply"
          >
            回复：{{ item.taxpayerDemandSummaryReply }}
          </div>
          <div
            class="order-content-item"
            :title="'原因：' + item.taxpayerDemandReason"
          >
            原因：{{ item.taxpayerDemandReason }}
          </div>
        </div>
      </div>
    </div>
    <ChatDialog
      v-model="visible"
      :labels="labels"
      :chat-list="chatList"
      :question="question"
      :timeRange="timeRange"
    />
  </div>
</template>

<script setup>
import { onMounted, ref, toRefs, watch } from "vue";
import { top20Jlgd, downloadJlgd } from "@/api/wtfx";
import ChatDialog from "./chatDialog.vue";
import { WarningFilled } from "@element-plus/icons-vue";
import { hasMenuPerm } from "@/utils/perm";
import { moduleList } from "@/utils";

const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  },
  download: {
    type: Boolean,
    default: true
  },
  size: {
    type: Number,
    default: 20
  }
});

const emit = defineEmits(["requested"]);
const { params } = toRefs(props);

const visible = ref(false);
const orderList = ref([]);

const chatList = ref([]);
const question = ref("");
const labels = ref([]);
const timeRange = ref({
  startTime: "",
  endTime: ""
});

const getOrderList = () => {
  const query = Object.assign({}, params.value, {
    pageSize: props.size
  });
  top20Jlgd(query).then((res) => {
    orderList.value = res.data;
    emit("requested", res.data);
  });
};

const showDialog = (item) => {
  chatList.value = item.dialogList;
  question.value = item.questionContent;
  labels.value = item.location
    ? item.labels.concat([item.location])
    : item.labels;
  timeRange.value = {
    startTime: item.serviceStartTime,
    endTime: item.serviceEndTime
  };
  visible.value = true;
};

const downloadTable = () => {
  downloadJlgd(params.value);
};

onMounted(() => {
  getOrderList();
});

watch(
  () => visible.value,
  (val) => {
    if (!val) {
      chatList.value = [];
      question.value = "";
      labels.value = [];
    }
  }
);
</script>

<style lang="scss" scoped>
.work-order {
  height: 100%;
  display: flex;
  flex-direction: column;
  &-title {
    display: flex;
    align-items: center;
    flex-shrink: 0;
    padding-bottom: 15px;
    .text {
      flex: 1;
    }
    .btn {
      cursor: pointer;
      font-size: 14px;
      flex-shrink: 0;
      color: #3374eb;
      line-height: 14px;
      display: flex;
      align-items: center;
      img {
        width: 14px;
        height: 14px;
      }
    }
  }

  .scroll {
    flex: 1;
    overflow: auto;
  }

  .item {
    background-color: rgba(255, 2555, 255, 0.95);
    padding: 30px 20px 20px 20px;
    border-radius: 10px;
    margin-top: 20px;
    font-size: 14px;
    position: relative;
    .confidence {
      position: absolute;
      top: 0px;
      right: 0px;
      width: 120px;
      font-size: 14px;
      height: 30px;
      line-height: 30px;
      text-align: center;
      color: #fff;
      background: linear-gradient(180deg, #4e8cff, #947dff);
      border: 1.5px solid #ffffff;
      border-radius: 0px 10px 0px 10px;
      box-shadow: rgba(134, 133, 253, 0.39) 0px 3px 4px;
      display: flex;
      align-items: center;
      padding-left: 10px;
      .el-icon {
        margin-right: 4px;
      }
    }
    &:first-child {
      margin-top: 0;
    }
    .row {
      display: flex;
      line-height: 32px;
      overflow: hidden;
      label {
        width: 76px;
        color: #606266;
        padding-left: 4px;
        &:after {
          content: "：";
        }
      }
    }
  }

  .order-content {
    width: 100%;
    background: #f4f5fe;
    padding: 5px 15px;
    font-size: 14px;
    &-item {
      margin-bottom: 10px;
      padding-top: 10px;
      line-height: 20px;
      overflow: hidden;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      text-overflow: ellipsis;
      width: 100%;
      border-top: 1px dashed #cbd2dd;
      &:first-child {
        border-top: none;
      }
    }
  }
}

.download-btn {
  &:hover {
    img {
      opacity: 0.5;
    }
  }
  &.is-disabled {
    img {
      opacity: 0.5;
    }
  }
}
</style>

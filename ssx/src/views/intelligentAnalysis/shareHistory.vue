<template>
  <div class="history-list">
    <app-page-list
      :request-fn="getReportList"
      :request-params="requestParams"
      :use-page="false"
      ref="listRef"
    >
      <template v-slot="item">
        <div class="history-list-item" :class="cls(item)">
          <div class="core">
            <div class="status-text">
              <img
                src="@/assets/images/my-report-start.png"
                v-if="item.status === '1'"
              />
              <img src="@/assets/images/znxz.png" v-if="item.status === '2'" />
              {{ statusText(item) }}
            </div>
            <div v-if="item.status === '2'" class="status-tips">分析办理</div>
            <div class="title-warpper" @click="handleSetHistory(item)">
              <div class="title">《{{ item.bgTitle }}》</div>
            </div>
          </div>
          <div class="bottom">
            <div class="time">{{ item.createTime }}</div>
            <div class="opt">
              <a
                href="javascript:;"
                class="download-btn"
                @click="handleDownload(item)"
              >
                <img src="@/assets/images/my-report-download.png" />
              </a>
            </div>
          </div>
        </div>
      </template>
    </app-page-list>
  </div>
</template>

<script setup>
import { getReportList, getOneReport, downloadReport } from "@/api/rhfx";
import { reportTypeRhfx } from "@/utils/common";
import { computed, ref } from "vue";

const props = defineProps({
  businessType: {
    type: String,
    default: reportTypeRhfx
  }
});

const listRef = ref();
const emit = defineEmits(["detail"]);

const requestParams = ref({
  businesstype: props.businessType,
  isShare: "Y"
});

//status   0  草稿  1 智能生成  2人工修正

const cls = computed(() => {
  return (item) => {
    const { status } = item;
    if (status === "0") {
      return "draft";
    }
  };
});

const statusText = computed(() => {
  return (item) => {
    const { status } = item;
    if (status === "0") {
      return "草稿";
    } else if (status === "1") {
      return "智能生成";
    } else {
      return "已人工修正";
    }
  };
});

const handleDownload = ({ id, bgTitle }) => {
  downloadReport(bgTitle, id);
};

const handleSetHistory = ({ id }) => {
  getOneReport(id).then((res) => {
    emit("detail", res.data);
  });
};

const refresh = () => {
  listRef.value.refresh();
};

defineExpose({
  refresh
});
</script>

<style lang="scss" scoped>
.history-list {
  height: 100%;
  overflow: auto;
  &-item {
    margin-top: 20px;
    height: 180px;
    padding: 16px 20px;
    border-radius: 10px;
    overflow: hidden;
    background-size: auto 100%;
    background-position: right center;
    background-repeat: no-repeat;
    background-image: url("@/assets/images/my-report-bg.png");
    &:first-child {
      margin-top: 0;
    }
    .bottom {
      margin-top: 8px;
      display: flex;
      color: #656a75;
      .time {
        flex: 1;
        font-weight: 400;
        font-size: 16px;
      }
      .opt {
        a {
          margin-left: 10px;
          &:hover {
            opacity: 0.6;
          }
        }
      }
    }
    .core {
      height: 114px;
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 16px;
      position: relative;
      .title-warpper {
        width: 100%;
        margin-top: 64px;
        height: 50px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        .title {
          color: #1b2337;
          width: 100%;
          display: -webkit-box;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 2;
          text-overflow: ellipsis;
          overflow: hidden;
        }
      }

      .status-text {
        position: absolute;
        top: 0px;
        left: 0px;
        font-size: 14px;
        color: #3374eb;
        display: flex;
        align-items: center;
        img {
          margin-right: 8px;
        }
      }
      .status-tips {
        position: absolute;
        top: 14px;
        right: 70px;
        display: inline-block;
        font-size: 16px;
        background: linear-gradient(270deg, #58beff, #8090ff);
        border-radius: 8px;
        color: #fff;
        padding: 5px 15px;
      }
    }
    &.draft {
      .download-btn {
        display: none;
      }
      .status-text {
        color: #d1880e;
      }
    }
  }
}
</style>

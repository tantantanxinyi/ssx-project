<template>
  <div>
    <div class="suggest-title">
      <span
        v-if="isDetail"
        class="commonTitle"
        :title="`[${issueType}]${title}`"
      >
        <span :style="getStyle(detailParams.issueType)"
          >[{{ detailParams.issueType }}]</span
        >
        {{ title }}
      </span>
      <div v-else>
        <span>自定义查询</span>
        <el-popover placement="bottom" :width="250" trigger="hover">
          <template #reference>
            <img
              src="@/assets/images/questionMark2.png"
              style="vertical-align: -4px"
            />
          </template>
          <div>
            <div>时间：{{ time.startTime }}至{{ time.endTime }}</div>
            <div v-if="tipsData.province?.length">
              地域：{{ joinStr(tipsData.province) }}{{ joinStr(tipsData.city)
              }}{{ joinStr(tipsData.county) }}
            </div>
            <div v-if="tipsData.department_lines?.length">
              部门条线：{{ joinStr(tipsData.department_lines) }}
            </div>
            <div v-if="tipsData.complaint_source_channel?.length">
              业务来源：{{ joinStr(tipsData.complaint_source_channel) }}
            </div>
            <div v-if="tipsData.issue_type?.length">
              问题类型：{{ joinStr(tipsData.issue_type) }}
            </div>
            <div v-if="tipsData.tax_business?.length">
              涉税业务：{{ joinStr(tipsData.tax_business) }}
            </div>
            <div v-if="tipsData.satisfaction_rating?.length">
              是否满意：{{ joinStr(tipsData.satisfaction_rating) }}
            </div>
          </div>
        </el-popover>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, toRefs } from "vue";

const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  },
  detailParams: {
    type: Object,
    default: () => {}
  }
});
const { params, detailParams } = toRefs(props);

const colorMap = {
  服务言行: "#3374EB",
  服务质效: "#00BBDA",
  其他侵害权益: "#8271FF",
  一般违法: "#FF4949",
  轻微举报: "#FF7D01"
};

const getStyle = (type) => {
  return {
    color: colorMap[type]
  };
};

const issueType = computed(() => {
  let data = detailParams.value;
  if (Object.keys(data).length) {
    return `${data.issueType}`;
  }
});

const title = computed(() => {
  let data = detailParams.value;
  if (Object.keys(data).length) {
    return `[${data.taxBusiness}](${data.taxBusinessClassificationReason})`;
  }
});

const time = computed(() => {
  return {
    startTime: params.value.startTime,
    endTime: params.value.endTime
  };
});

const tipsData = computed(() => {
  if (!isDetail.value) {
    let res = {};
    if (params.value?.labels?.length > 0) {
      params.value.labels.forEach((item) => {
        if (!res[item.code]) {
          res[item.code] = [];
        }
        res[item.code].push(item.value);
      });
    }
    return res;
  }
  return {};
});

const joinStr = (data) => {
  if (data) {
    return data.join("、");
  }
  return "";
};

const isDetail = computed(() => {
  if (!Object.keys(detailParams.value)) {
    return false;
  }
  return (
    detailParams.value.issueType &&
    detailParams.value.taxBusiness &&
    detailParams.value.taxBusinessClassificationReason
  );
});
</script>

<style lang="scss" scoped>
.suggest-title {
  height: 35px;
  font-size: 26px;
  font-weight: 700;
  color: #000000;
  display: flex;
  align-items: center;
  justify-content: center;

  span {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  img {
    margin-left: 20px;
    width: 28px;
    height: 28px;
  }
}
</style>

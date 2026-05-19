<template>
  <div>
    <div class="suggest-title">
      <span>自定义查询</span>
      <el-popover
        placement="bottom"
        :width="400"
        trigger="hover"
        popper-class="popper"
      >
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
          <div v-if="tipsData.question_source?.length">
            问题来源：{{ joinStr(tipsData.question_source) }}
          </div>
          <div v-if="tipsData.department_lines?.length">
            部门条线：{{ joinStr(tipsData.department_lines) }}
          </div>
          <div v-if="tipsData.business_item_second?.length">
            业务事项：{{ joinStr(tipsData.business_item_second) }}
          </div>
          <div v-if="tipsData.suggested_classification?.length">
            意见分类：{{ joinStr(tipsData.suggested_classification) }}
          </div>
          <div v-if="tipsData.solution_evaluation?.length">
            是否办结：{{ joinStr(tipsData.solution_evaluation) }}
          </div>
          <div v-if="tipsData.phone_number?.length">
            联系方式：{{ joinStr(tipsData.phone_number) }}
          </div>
          <div v-if="tipsData.demand_personnel_identity?.length">
            诉求人身份：{{ joinStr(tipsData.demand_personnel_identity) }}
          </div>
          <div v-if="tipsData.demand_channel?.length">
            诉求提及办税渠道：{{ joinStr(tipsData.demand_channel) }}
          </div>
          <div v-if="tipsData.tax_policy_measure_second?.length">
            政策举措：{{ joinStr(tipsData.tax_policy_measure_second) }}
          </div>
        </div>
      </el-popover>
    </div>
  </div>
</template>

<script setup>
import { toRefs, computed } from "vue";

const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  }
});
const { params } = toRefs(props);

const tipsData = computed(() => {
  let res = {};
  if (params.value.labels.length > 0) {
    params.value.labels.forEach((item) => {
      if (!res[item.code]) {
        res[item.code] = [];
      }
      res[item.code].push(item.value);
    });
  }
  return res;
});

const joinStr = (data) => {
  if (data) {
    return data.join("、");
  }
  return "";
};

const time = computed(() => {
  return {
    startTime: params.value.startTime,
    endTime: params.value.endTime
  };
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

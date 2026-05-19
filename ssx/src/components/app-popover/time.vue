<template>
  <app-popover ref="popoverRef" :disabled="disabled">
    <template #label>
      <span v-bind="$attrs"
        >{{ label
        }}<el-icon v-if="!disabled" :style="{ top: '2px' }"
          ><CaretBottom class="icon" /></el-icon
      ></span>
    </template>
    <div class="app-time-select">
      <div class="list">
        <div
          v-for="(item, index) in timeList"
          :key="index"
          class="item"
          :class="{ active: index === type }"
          @click="handleClick(item, index)"
        >
          {{ item.title }}
        </div>
      </div>
      <el-divider class="divider" />
      <div class="custom">
        <label>自定义</label>
        <div class="row">
          <span>从</span>
          <el-date-picker
            v-model="customStartTime"
            type="date"
            :teleported="false"
            :disabled-date="startDisabled"
            value-format="YYYY-MM-DD"
          />
        </div>
        <div class="row">
          <span>至</span>
          <el-date-picker
            v-model="customEndTime"
            type="date"
            :teleported="false"
            :disabled-date="endDisabled"
            value-format="YYYY-MM-DD"
          />
        </div>
      </div>
      <div class="confirm-btn">
        <el-button type="primary" @click="handleSubmit">确认</el-button>
        <el-button @click="handleClear" v-if="clearable">清空</el-button>
      </div>
    </div>
  </app-popover>
</template>

<script setup>
import { ref, computed, toRefs, watch } from "vue";
import { useDate, defaultTimeRange } from "@/hooks/useDate";
import { ElMessage } from "element-plus";
import { disabledStartTime, disabledEndTime } from "@/utils";
import { CaretBottom } from "@element-plus/icons-vue";
const emit = defineEmits(["update:startTime", "update:endTime", "change"]);

const { currentWeek, currentMonth, currentYear } = useDate();
const props = defineProps({
  startTime: {
    type: String,
    default: ""
  },
  endTime: {
    type: String,
    default: ""
  },
  clearable: {
    type: Boolean,
    default: false
  },
  defaultTime: {
    type: Array,
    default: () => [defaultTimeRange().startTime, defaultTimeRange().endTime]
  },
  disabled: {
    type: Boolean,
    default: false
  }
});
const popoverRef = ref();
const timeList = ref([
  {
    title: "默认",
    value: props.defaultTime
  },
  // {
  //   title: "一天内",
  //   value: today
  // },
  {
    title: "本周",
    value: currentWeek
  },
  {
    title: "本月",
    value: currentMonth
  },
  {
    title: "本年",
    value: currentYear
  }
]);

const isCustom = ref(false);
const type = ref(-1);
const { startTime, endTime } = toRefs(props);
const customStartTime = ref("");
const customEndTime = ref("");
if (
  (!startTime.value && !endTime.value) ||
  (props.defaultTime[0] === startTime.value &&
    props.defaultTime[1] === endTime.value &&
    type.value === 0)
) {
  isCustom.value = false;
  customStartTime.value = props.defaultTime[0];
  customEndTime.value = props.defaultTime[1];
} else {
  isCustom.value = true;
  customStartTime.value = startTime.value;
  customEndTime.value = endTime.value;
}
const startDateText = ref(startTime.value);
const endDateText = ref(endTime.value);

const label = computed(() => {
  if (startDateText.value && endDateText.value) {
    return `${startDateText.value}至${endDateText.value}`;
  } else {
    return `时间`;
  }
});

const startDisabled = (date) => {
  return disabledStartTime(date, customEndTime.value);
};

const endDisabled = (date) => {
  return disabledEndTime(date, customStartTime.value);
};

const handleClick = (item, index) => {
  type.value = index;
  isCustom.value = false;
  customStartTime.value = props.defaultTime[0];
  customEndTime.value = props.defaultTime[1];
  sendValue(item.value[0], item.value[1]);
  popoverRef.value.close();
};

const handleSubmit = () => {
  if (!customStartTime.value || !customEndTime.value) {
    return;
  }
  type.value = -1;
  isCustom.value = true;
  const st = Number(customStartTime.value.replace(/-/g, ""));
  const et = Number(customEndTime.value.replace(/-/g, ""));
  if (st > et) {
    ElMessage.error("开始时间不能晚于结束时间");
    return;
  }
  sendValue(customStartTime.value, customEndTime.value);
  popoverRef.value.close();
};

const handleClear = () => {
  customStartTime.value = "";
  customEndTime.value = "";
  type.value = -1;
  isCustom.value = false;
  sendValue("", "");
  popoverRef.value.close();
};

const sendValue = (value1, value2) => {
  startDateText.value = value1;
  endDateText.value = value2;
  emit("update:startTime", value1);
  emit("update:endTime", value2);
  emit("change", {
    startTime: value1,
    endTime: value2
  });
};

watch(
  () => [props.startTime, props.endTime],
  () => {
    if (!props.startTime || !props.endTime) {
      return;
    }
    startDateText.value = props.startTime;
    endDateText.value = props.endTime;
    if (
      props.startTime === props.defaultTime[0] &&
      props.endTime === props.defaultTime[1]
    ) {
      type.value = 0;
    }
  },
  {
    immediate: true
  }
);

watch(
  () => props.defaultTime,
  () => {
    timeList.value[0].value = [props.defaultTime[0], props.defaultTime[1]];
    // console.log(props.defaultTime);
  },
  {
    immediate: true
  }
);
</script>

<style lang="scss" scoped>
.app-time-select {
  width: 260px;
  .title {
    color: #c4c7ce;
    line-height: 32px;
  }
  .divider {
    margin: 12px 0;
  }
  .list {
    .item {
      line-height: 32px;
      padding: 0 8px;
      border-radius: 4px;
      cursor: pointer;
      &.active {
        color: #c4c7ce;
        background-color: #fff;
        cursor: not-allowed;
      }
      &:not(.active):hover {
        background-color: rgba(78, 110, 242, 0.08);
        color: #315ef0;
      }
    }
  }
  .custom {
    label {
      font-size: 13px;
    }
    .row {
      margin-top: 10px;
      span {
        margin-right: 8px;
      }
    }
  }
  .confirm-btn {
    margin-top: 10px;
  }
}
</style>

<template>
  <div className="flex items-center">
    <div class="time-range-type">
      <el-radio-group v-model="type" size="large">
        <el-radio-button
          :label="item.value"
          v-for="item in rangeList"
          :key="item.value"
          >{{ item.name }}</el-radio-button
        >
      </el-radio-group>
    </div>
    <div class="time-range">
      <el-date-picker
        class="w-[160px]"
        v-model="range[0]"
        type="date"
        :placeholder="startPlaceholder"
        size="large"
        clearable
        :disabled-date="startDisabled"
        @change="
          (value) => {
            handleTimeRangeChange(value, 'start');
          }
        "
      />
      <div class="inline-block w-[16px] text-center">-</div>
      <el-date-picker
        class="w-[160px]"
        v-model="range[1]"
        type="date"
        :placeholder="endPlaceholder"
        size="large"
        clearable
        :disabled-date="endDisabled"
        @change="
          (value) => {
            handleTimeRangeChange(value, 'end');
          }
        "
      />
    </div>
  </div>
</template>

<script setup>
import { ref, watch, toRefs } from "vue";
import moment from "moment";
import { useDate, defaultTimeRange } from "@/hooks/useDate";
import { cloneDeep } from "lodash";
import { disabledStartTime, disabledEndTime } from "@/utils";
const { today, currentWeek, currentMonth, currentYear } = useDate();
const props = defineProps({
  rangeList: {
    type: Array,
    default: () => [
      {
        name: "本年",
        value: "0"
      },
      {
        name: "本月",
        value: "1"
      },
      {
        name: "本周",
        value: "2"
      }
    ]
  },
  timeRangeType: {
    type: String,
    default: "0"
  },
  timeRange: {
    type: Array,
    default: () => [defaultTimeRange().startTime, defaultTimeRange().endTime]
  },
  startPlaceholder: {
    type: String,
    default: "请选择时间"
  },
  endPlaceholder: {
    type: String,
    default: "请选择时间"
  }
});

const { timeRangeType, timeRange, startPlaceholder, endPlaceholder } =
  toRefs(props);

const emit = defineEmits(["update:timeRangeType", "update:timeRange"]);
const format = "YYYY-MM-DD";

const type = ref("");
const range = ref([]);

const setTime = () => {
  if (["0", "1", "2", "3"].includes(type.value)) {
    let start = "";
    let end = "";
    if (type.value === "0") {
      start = currentYear[0];
      end = currentYear[1];
    } else if (type.value === "1") {
      start = currentMonth[0];
      end = currentMonth[1];
    } else if (type.value === "2") {
      const week = currentWeek;
      start = week[0];
      end = week[1];
    } else if (type.value === "3") {
      start = today[0];
      end = today[1];
    }
    range.value = [start, end];
    emit("update:timeRange", range.value);
  }
};

const handleTimeRangeChange = (value, type) => {
  //清空输入框 设置值为最后一次的正常值
  if (!value) {
    // const cloneRange = cloneDeep(timeRange.value);
    // if (type === "start") {
    //   range.value[0] = cloneRange[0];
    // } else if (type === "end") {
    //   range.value[1] = cloneRange[1];
    // }
    return;
  }
  let newRange = [...range.value];
  if (type === "start") {
    newRange[0] = moment(new Date(value)).format(format);
  } else if (type === "end") {
    newRange[1] = moment(new Date(value)).format(format);
  }
  range.value = newRange;
  emit("update:timeRange", range.value);
};

const startDisabled = (date) => {
  return disabledStartTime(date, range.value[1]);
};

const endDisabled = (date) => {
  return disabledEndTime(date, range.value[0]);
};

watch(
  () => timeRangeType.value,
  (val) => {
    type.value = val;
  },
  {
    immediate: true
  }
);

watch(
  () => type.value,
  () => {
    emit("update:timeRangeType", type.value);
    setTime();
  }
);

watch(
  () => timeRange.value,
  (val) => {
    range.value = cloneDeep(val);
  },
  {
    immediate: true
  }
);
</script>

<style lang="scss" scoped>
.time-range {
  margin-left: 16px;
  flex: 1;
  :deep(.el-date-editor.el-input, .el-date-editor.el-input__wrapper) {
    --el-date-editor-width: 145px;
    --el-input-border-color: #abc0e4;
    border-radius: 20px;
  }
  :deep(.el-range-separator) {
    padding: 0;
  }
  :deep(.el-range-input) {
    text-align: center;
    width: 45%;
  }
  :deep(.el-date-editor .el-range__icon) {
    font-size: 20px;
  }
  :deep(.el-input__inner) {
    width: 70px;
  }
}

.time-range-type {
  :deep(.el-radio-button) {
    --el-radio-button-checked-bg-color: transparent;
    --el-radio-button-checked-text-color: var(--el-color-primary);
    --el-border: 1px solid #abc0e4;
  }
  :deep(.el-radio-button__original-radio:checked + .el-radio-button__inner) {
    background-color: #fff !important;
  }
}
</style>

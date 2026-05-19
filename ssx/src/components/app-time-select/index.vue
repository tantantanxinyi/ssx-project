<template>
  <el-row :gutter="10">
    <el-col :span="4">
      <el-select
        v-model="dateParams.year"
        placeholder="请选择年份"
        @change="handleYearChange"
        :clearable="false"
      >
        <el-option
          v-for="item in yearOptions"
          :key="item.code"
          :label="item.name"
          :value="item.code"
        />
      </el-select>
    </el-col>
    <el-col :span="4">
      <el-select
        v-model="dateParams.quarter"
        placeholder="请选择季度"
        :clearable="false"
        :disabled="!dateParams.year"
        @change="handleQuarter"
        @clear="handleClear"
      >
        <el-option
          v-for="item in quarterOptions"
          :key="item.code"
          :label="item.name"
          :value="item.code"
          :disabled="item.disabled"
        />
      </el-select>
    </el-col>
    <el-col :span="4">
      <el-select
        v-model="dateParams.month"
        placeholder="请选择月份"
        :clearable="false"
        :disabled="!dateParams.year"
        @change="handleMonthChange"
        @clear="handleClear"
      >
        <el-option
          v-for="item in monthOptions"
          :key="item.code"
          :label="item.name"
          :value="item.code"
          :disabled="item.disabled"
        />
      </el-select>
    </el-col>
    <el-col :span="10">
      <el-date-picker
        v-model="timeRange[0]"
        type="date"
        placeholder="请选择时间范围起"
        style="width: calc(50% - 8px)"
        value-format="YYYY-MM-DD"
        :clearable="false"
        :disabled-date="startDisabled"
        @change="
          (value) => {
            handleTimeChange(value, 'start');
          }
        "
      />
      <div class="inline-block w-[16px] text-center">-</div>
      <el-date-picker
        v-model="timeRange[1]"
        type="date"
        placeholder="请选择时间范围止"
        style="width: calc(50% - 8px)"
        value-format="YYYY-MM-DD"
        :clearable="false"
        :disabled-date="endDisabled"
        @change="
          (value) => {
            handleTimeChange(value, 'end');
          }
        "
      />
    </el-col>
  </el-row>
</template>

<script setup>
import { onMounted, ref, watch } from "vue";
import dayjs from "dayjs";
import { disabledStartTime, disabledEndTime } from "@/utils";
const props = defineProps({
  modelValue: {
    type: Object,
    default: () => {}
  }
});

const emit = defineEmits(["update:modelValue", "change"]);

const timeRange = ref([]);

const dateParams = ref({});

const yearOptions = ref([]);

const quarterOptions = ref([
  {
    code: 3,
    name: "Q1"
  },
  {
    code: 6,
    name: "Q2"
  },
  {
    code: 9,
    name: "Q3"
  },
  {
    code: 12,
    name: "Q4"
  }
]);

const monthOptions = ref([
  {
    code: 1,
    name: "1月"
  },
  {
    code: 2,
    name: "2月"
  },
  {
    code: 3,
    name: "3月"
  },
  {
    code: 4,
    name: "4月"
  },
  {
    code: 5,
    name: "5月"
  },
  {
    code: 6,
    name: "6月"
  },
  {
    code: 7,
    name: "7月"
  },
  {
    code: 8,
    name: "8月"
  },
  {
    code: 9,
    name: "9月"
  },
  {
    code: 10,
    name: "10月"
  },
  {
    code: 11,
    name: "11月"
  },
  {
    code: 12,
    name: "12月"
  }
]);

const handleTimeChange = (value, type) => {
  if (type && !value) {
    const { startTime, endTime } = props.modelValue;
    if (type === "start") {
      timeRange.value[0] = startTime;
      hasYearInOptions(startTime);
    } else if (type === "end") {
      timeRange.value[1] = endTime;
    }
    return;
  }
  if (value && type === "start") {
    hasYearInOptions(value);
  }
  updateModelValue();
};

const hasYearInOptions = (value) => {
  const year = value.split("-")[0];
  const isShowYear = yearOptions.value.find((item) => item.code === year);
  if (isShowYear) {
    dateParams.value.year = year;
  } else {
    dateParams.value.year = "";
  }
};

const updateModelValue = () => {
  emit("update:modelValue", {
    ...dateParams.value,
    startTime: timeRange.value[0],
    endTime: timeRange.value[1]
  });
};

const startDisabled = (date) => {
  return disabledStartTime(date, timeRange.value[1]);
};

const endDisabled = (date) => {
  return disabledEndTime(date, timeRange.value[0]);
};

const handleYearChange = (value) => {
  dateParams.value.quarter = "";
  dateParams.value.month = "";
  let startDate = dayjs(new Date(value)).startOf("year").format("YYYY-MM-DD");
  let endDate = dayjs(new Date(value)).endOf("year").format("YYYY-MM-DD");
  timeRange.value = [startDate, endDate];
  updateModelValue();
};

const handleQuarter = (value) => {
  dateParams.value.month = "";
  let startDate = dayjs(new Date(dateParams.value.year, value - 3))
    .startOf("month")
    .format("YYYY-MM-DD");
  let endDate = dayjs(new Date(dateParams.value.year, value - 1))
    .endOf("month")
    .format("YYYY-MM-DD");
  timeRange.value = [startDate, endDate];
  updateModelValue();
};

const handleMonthChange = (value) => {
  dateParams.value.quarter = "";
  const date = dayjs(new Date(dateParams.value.year, value - 1));
  const startDate = dayjs(date).startOf("month").format("YYYY-MM-DD");
  const endDate = dayjs(date).endOf("month").format("YYYY-MM-DD");
  timeRange.value = [startDate, endDate];
  updateModelValue();
};

const handleClear = () => {
  let startDate = dayjs(new Date(dateParams.value.year))
    .startOf("year")
    .format("YYYY-MM-DD");

  let endDate = dayjs(new Date(dateParams.value.year))
    .endOf("year")
    .format("YYYY-MM-DD");

  timeRange.value = [startDate, endDate];
  handleTimeChange();
};

const handleYearOptions = () => {
  const currentYear = dayjs().year();
  for (let year = 2024; year <= currentYear; year++) {
    yearOptions.value.push({
      code: year.toString(),
      name: year.toString()
    });
  }
};

watch(
  () => props.modelValue,
  (val) => {
    dateParams.value = { ...val };
    timeRange.value = [val.startTime, val.endTime];
  },
  { immediate: true }
);

onMounted(() => {
  handleYearOptions();
});
</script>

<template>
  <app-panel v-bind="panelProps" @resize="handleResize">
    <template #title>
      <slot name="title"></slot>
    </template>

    <template #top-right>
      <div v-if="useDateChange" class="flex items-center">
        <el-radio-group
          v-if="useTypeChange"
          v-model="chartType"
          size="small"
          class="mr-4"
        >
          <el-radio-button label="0">折线图</el-radio-button>
          <el-radio-button label="1">柱状图</el-radio-button>
        </el-radio-group>

        <el-radio-group
          v-if="canChangeQuarter"
          v-model="dateChangeType"
          size="small"
        >
          <el-radio-button label="0">按月</el-radio-button>
          <el-radio-button label="1">按季</el-radio-button>
        </el-radio-group>

        <el-radio-group
          v-if="canChangeMonth"
          v-model="dateChangeType"
          size="small"
        >
          <el-radio-button label="0">按月</el-radio-button>
          <el-radio-button label="2">按半月</el-radio-button>
        </el-radio-group>
      </div>
    </template>
    <div :style="getStyle" class="relative">
      <app-echarts-line
        v-if="chartType === '0'"
        :data="chartData"
        ref="chartRef"
        v-bind="$attrs"
        :x-key="xKey"
        :y-key="yKey"
        :interval="defaultInterval"
        use-month-label-color
        :grid="defaultGrid"
        @chart-click="(...args) => emit('chart-click', ...args)"
      />
      <app-echarts-bar
        v-else
        :data="chartData"
        ref="chartRef"
        v-bind="$attrs"
        :x-key="xKey"
        :y-key="yKey"
        :grid="defaultGrid"
        :showLegend="true"
        use-month-label-color
        :interval="defaultInterval"
        @chart-click="(...args) => emit('chart-click', ...args)"
      />
      <app-empty v-if="!chartData.length" class="absolute" />
    </div>
  </app-panel>
</template>

<script setup>
import { computed, ref, watch, nextTick } from "vue";
import {
  convertMonthDataName,
  convertQuarterDataName,
  convertQuarterAble,
  convertFullMonthAble,
  convertFullMonthDataName,
  convertHalfMonthDataName
} from "@/utils";
import { cloneDeep } from "lodash";
const emit = defineEmits(["resize", "typeChange", "click", "chart-click"]);
const props = defineProps({
  panelProps: {
    type: Object,
    default: () => ({})
  },
  data: {
    type: Array,
    default: () => []
  },
  height: {
    type: String,
    default: "240px"
  },
  colorList: {
    type: Array,
    default: () => [
      {
        color: "#3374EB",
        barColor: ["rgba(73,158,237,0.00)", "rgba(73,158,237,0.6)"]
      },
      {
        color: "#03BC95",
        barColor: ["rgba(3,188,149,0.00)", "rgba(3,188,149,0.6)"]
      },
      {
        color: "#FF9900",
        barColor: ["rgba(255,153,0,0.00)", "rgba(255,153,0,0.6)"]
      },
      {
        color: "#F7413D",
        barColor: ["rgba(247,65,61,0.00)", "rgba(247,65,61,0.6)"]
      }
    ]
  },
  xKey: {
    type: String,
    default: "name"
  },
  yKey: {
    type: String,
    default: "count"
  },
  useDateChange: {
    type: Boolean,
    default: true
  },
  useLoop: {
    type: Boolean,
    default: false
  },
  active: {
    type: Number,
    default: -1
  },
  grid: {
    type: Object,
    default: () => {}
  },
  interval: {
    type: Number,
    default: 0
  },
  useTypeChange: {
    type: Boolean,
    default: false
  }
});

const defaultGrid = ref(props.grid);
const activeIndex = ref(props.active);
const cloneData = computed(() => {
  return cloneDeep(props.data);
});
const chartData = ref([]);
const chartType = ref("0");
const dateChangeType = ref("");
const chartRef = ref();
const getStyle = computed(() => {
  return {
    height: props.height
  };
});

const canChangeQuarter = computed(() => {
  return cloneData.value.some(({ data }) => {
    return convertQuarterAble(data, props.xKey);
  });
});

const canChangeMonth = computed(() => {
  return cloneData.value.some(({ data }) => {
    return convertFullMonthAble(data, props.xKey);
  });
});

const getLoopData = (data) => {
  //useLoop 且  active > -1 则数据需要切割
  return props.useLoop && activeIndex.value > -1
    ? data.splice(0, activeIndex.value + 1)
    : data;
};

const monthData = computed(() => {
  //如果是半月转成的月
  if (canChangeMonth.value) {
    return cloneData.value.map(({ data, name }) => {
      const tempData = convertFullMonthDataName(data, props.xKey, props.yKey);
      return {
        name,
        data: getLoopData(tempData)
      };
    });
  } else {
    //普通按月
    return cloneData.value.map(({ data, name }) => {
      const tempData = convertMonthDataName(data, props.xKey);
      return {
        name,
        data: getLoopData(tempData)
      };
    });
  }
});

const quarterData = computed(() => {
  //按季度
  return cloneData.value.map(({ data, name }) => {
    const tempData = convertQuarterDataName(data, props.xKey, props.yKey);
    return {
      name,
      data: getLoopData(tempData)
    };
  });
});

const halfMonthData = computed(() => {
  //按半月
  return cloneData.value.map(({ data, name }) => {
    const tempData = convertHalfMonthDataName(data, props.xKey);
    return {
      name,
      data: getLoopData(tempData)
    };
  });
});

const defaultInterval = computed(() => {
  let interval = 0;
  if (chartData.value.length) {
    const hasValueData = chartData.value.filter((item) => item.data.length);
    if (hasValueData && hasValueData.length) {
      if (hasValueData[0].data.length >= 20) {
        interval = 2;
      } else if (hasValueData[0].data.length >= 30) {
        interval = 3;
      } else if (hasValueData[0].data.length >= 40) {
        interval = 4;
      }
    }
  }
  return Math.max(props.interval, interval);
});

const setData = (data) => {
  chartData.value =
    data
      .map((item, index) => {
        return {
          name: item.name,
          data: item.data,
          color: props.colorList[index].color || "#3374EB",
          barColor: props.colorList[index].barColor || [
            "rgba(73,158,237,0.00)",
            "rgba(73,158,237,0.6)"
          ]
        };
      })
      .filter((item) => item.data.length) || [];
};

const handleResize = () => {
  emit("resize");
};

const resize = () => {
  chartRef.value && chartRef.value.resize();
};

const getImage = () => {
  return chartRef.value.getImage();
};

const getData = () => {
  return chartData.value;
};

watch(
  () => props.data,
  () => {
    dateChangeType.value = "";
    nextTick(() => {
      if (props.useDateChange) {
        //需要切换月/季且有超过12个月的数据  默认按季度
        //其他情况按月
        if (canChangeQuarter.value) {
          dateChangeType.value = "1";
        } else {
          dateChangeType.value = "0";
        }
      } else {
        dateChangeType.value = "0";
      }
    });
  },
  {
    deep: true
  }
);

watch(
  () => dateChangeType.value,
  (val) => {
    activeIndex.value = -1;
    let data = [];
    if (val === "0") {
      data = monthData.value;
    } else if (val === "1") {
      data = quarterData.value;
    } else if (val === "2") {
      data = halfMonthData.value;
    }
    setData(data);
    const size = data[0]?.data?.length || 0;
    nextTick(() => {
      emit("typeChange", val, size);
    });
  }
);

watch(
  () => props.active,
  () => {
    activeIndex.value = props.active;
    if (dateChangeType.value === "0") {
      setData(monthData.value);
    } else if (dateChangeType.value === "1") {
      setData(quarterData.value);
    } else if (dateChangeType.value === "2") {
      setData(halfMonthData.value);
    }
  }
);

defineExpose({
  resize,
  getImage,
  getData
});
</script>

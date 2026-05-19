<template>
  <app-date-line-panel
    :panel-props="panelProps"
    :data="chartData"
    show-legend
    :useDateChange="useDateChange"
    :x-key="xKey"
    :y-key="yKey"
    :height="height"
    ref="chartRef"
    use-loop
    :active="currentIndex"
    @resize="handleResize"
    @typeChange="handleTypeChange"
    @chart-click="(...args) => emit('chart-click', ...args)"
  >
    <template #title>
      <span>
        {{ title }}
      </span>
      <template v-if="dataSize > 2">
        <i
          v-if="!isPlaying"
          class="icon iconfont icon-xingzhuangjiehe2 play-btn"
          @click="handlePlay"
        ></i>
        <i
          v-else
          class="icon iconfont icon-bianzu play-btn"
          @click="handlePause"
        ></i>
      </template>
    </template>
  </app-date-line-panel>
</template>

<script setup>
import { cloneDeep } from "lodash";
import { computed } from "vue";
import { onBeforeUnmount, ref, watch, nextTick } from "vue";
const emit = defineEmits(["change", "getData", "click", "chart-click"]);
const props = defineProps({
  title: {
    type: String
  },
  data: {
    type: Array,
    default: () => []
  },
  xKey: {
    type: String,
    default: "data"
  },
  yKey: {
    type: String,
    default: "count"
  },
  interval: {
    type: Number,
    default: 2000
  },
  height: {
    type: String,
    default: "240px"
  },
  loading: {
    type: Boolean,
    default: false
  },
  empty: {
    type: Boolean,
    default: false
  },
  useDateChange: {
    type: Boolean,
    default: false
  }
});

const chartData = ref(cloneDeep(props.data));
const chartRef = ref();
const isPlaying = ref(false);
const currentIndex = ref(-1);
const dataSize = ref(0);
let handle = null;

const panelProps = computed(() => {
  return {
    empty: props.empty,
    loading: props.loading,
    trigger: "v-show"
  };
});

const handleResize = () => {
  chartRef.value.resize();
};

const handleTypeChange = (_type, len) => {
  //0 按月 1 按季
  //类型修改 重置active;
  currentIndex.value = -1;
  dataSize.value = len;
  emitChange();
};

const emitChange = () => {
  nextTick(() => {
    emit("change", currentIndex.value, chartRef.value.getData());
  });
};

const runNext = () => {
  if (currentIndex.value === dataSize.value - 1 || currentIndex.value < 1) {
    currentIndex.value = 1;
    emitChange();
  } else {
    currentIndex.value++;
    emitChange();
    if (currentIndex.value === dataSize.value - 1) {
      clearInterval(handle);
      isPlaying.value = false;
    }
  }
};

const changeData = () => {
  if (isPlaying.value) {
    //立即执行一次
    runNext();
  }
  handle = setInterval(() => {
    runNext();
  }, props.interval);
};

const handlePlay = () => {
  isPlaying.value = true;
  changeData();
};

const handlePause = () => {
  isPlaying.value = false;
  clearInterval(handle);
};

onBeforeUnmount(() => {
  clearInterval(handle);
});

watch(
  () => props.data,
  () => {
    clearInterval(handle);
    isPlaying.value = false;
    chartData.value = cloneDeep(props.data);
    currentIndex.value = -1;
  }
);
</script>

<style lang="scss" scoped>
.play-btn {
  color: #3374eb;
  font-size: 26px;
  margin-left: 12px;
  cursor: pointer;
}
.qs-warpper {
  height: 240px;
}
.time-line {
  display: flex;
  margin-bottom: 20px;
  &-left {
    flex: 0 0 50px;
  }
  &-right {
    flex: 1;
    overflow: hidden;
    ::v-deep(.el-steps) {
      flex-wrap: wrap;
    }
  }
}
:deep(.el-step__icon) {
  background: #cbd2dd;
  transform: scale(0.417);
  transform-origin: 50% 50%;
}
:deep(.el-step__head.is-finish) {
  .el-step__icon {
    background: #3374eb;
  }
}
:deep(.el-step__icon.is-text) {
  border: none;
}
:deep(.el-step__icon-inner) {
  color: transparent;
}
:deep(.el-step__description) {
  color: #808792;
  font-size: 14px;
  padding-top: 8px;
  padding-left: 0 !important;
  padding-right: 0 !important;
}
:deep(.el-step__line-inner) {
  transition: all 0s ease 0s;
}
</style>

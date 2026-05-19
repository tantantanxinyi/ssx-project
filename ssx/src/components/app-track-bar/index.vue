<template>
  <div class="app-track-bar" ref="chartRef" :class="cls">
    <div
      v-for="(item, index) in data"
      class="app-track-bar-item"
      :key="index"
      :style="itemStyle"
      :class="itemCls(index)"
      @click="handleClick(item, index)"
    >
      <div class="flag" v-if="useFlag">
        <div class="flag-core" :style="flagStyle(item, index)">
          {{ index + 1 }}
        </div>
      </div>
      <div class="app-track-bar-item-right">
        <div class="name ellipsis" :title="item[nameKey]">
          {{ item[nameKey] }}
        </div>
        <div class="core">
          <div class="track">
            <div class="bar" :style="getStyle(item, index)"></div>
          </div>
          <div class="text" :style="textStyle">{{ item[countKey] }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, ref, watch } from "vue";
const props = defineProps({
  data: {
    type: Array,
    default: () => []
  },
  nameKey: {
    type: String,
    required: true
  },
  countKey: {
    type: String,
    required: true
  },
  widthKey: {
    type: String
  },
  color: {
    type: Array,
    default: () => ["#3374eb 1%", "#33d9eb 99%"]
  },
  size: {
    type: String,
    default: "default"
  },
  gap: {
    type: Number,
    default: 0
  },
  customColor: {
    type: Function
  },
  customWidth: {
    type: Function
  },
  useFlag: {
    type: Boolean,
    default: false
  },
  textPosition: {
    type: String,
    default: "right",
    validator(value) {
      return ["top", "right"].includes(value);
    }
  },
  textColor: {
    type: String,
    default: "#3374eb"
  },
  useClick: {
    type: Boolean,
    default: false
  }
});

const chartRef = ref();
const trackWidth = ref(0);
const active = ref(-1);
const emit = defineEmits(["click"]);

const cls = computed(() => {
  let base = [`app-track-bar-${props.size}`];
  if (props.textPosition === "top") {
    base.push("app-track-bar-text-top");
  }
  return base;
});

const setTrackWidth = () => {
  let width = 0;
  if (chartRef.value) {
    //80 = padding 0 10 + margin-left 10 + text 50
    if (props.textPosition === "top") {
      width = chartRef.value.offsetWidth - 20;
    } else if (props.size === "default") {
      width = chartRef.value.offsetWidth - 80;
    } else if (props.size === "large") {
      width = chartRef.value.offsetWidth - 130;
    }
    if (props.useFlag) {
      width -= 42;
    }
  }
  trackWidth.value = width;
};

const itemCls = computed(() => {
  return (index) => {
    if (index === active.value) {
      return "active";
    }
    return "";
  };
});

const getStyle = computed(() => {
  let startColor = props.color[0];
  let endColor = props.color[1];
  return (item, index) => {
    if (props.customColor) {
      [startColor, endColor] = props.customColor(item, index);
    }
    const background = `linear-gradient(90deg, ${startColor}, ${endColor})`;
    const percent = Number(item[props.widthKey].toString().split("%")[0]) / 100;
    let width = Math.max(trackWidth.value * percent, 2);
    if (props.customWidth) {
      width = props.customWidth(item, index);
    }
    return {
      width: width + "px",
      background
    };
  };
});

const flagStyle = computed(() => {
  let startColor = props.color[0];
  return (item, index) => {
    if (props.customColor) {
      [startColor] = props.customColor(item, index);
    }
    const background = `${startColor}`;
    return {
      background
    };
  };
});

const itemStyle = computed(() => {
  let style = {};
  if (props.gap) {
    style.marginBottom = props.gap + "px";
  }
  if (props.useClick) {
    style.cursor = "pointer";
  }
  return style;
});

const textStyle = computed(() => {
  return {
    color: props.textColor
  };
});

const handleClick = (item, index) => {
  if (props.useClick) {
    if (active.value !== index) {
      active.value = index;
      emit("click", item);
    } else {
      active.value = -1;
      emit("click", null);
    }
  }
};

const getChartRef = () => {
  return chartRef;
};

const resetActive = () => {
  active.value = -1;
};

watch(
  () => props.data,
  () => {
    nextTick(() => {
      setTrackWidth();
    });
  },
  {
    immediate: true
  }
);

defineExpose({
  getChartRef,
  resetActive
});
</script>

<style lang="scss" scoped>
.app-track-bar {
  &-item {
    display: flex;
    align-items: center;
    &.active {
      .name,
      .text {
        color: #3374eb !important;
      }
    }
    .flag {
      flex-shrink: 0;
      height: 36px;
      width: 42px;
      padding: 7px 10px 3px 0;
      &-core {
        color: #fff;
        height: 100%;
        text-align: center;
        line-height: 26px;
        border-radius: 4px;
        padding-right: 4px;
        clip-path: polygon(0 0, 25px 0, 100% 13px, 25px 26px, 0 26px);
      }
    }
    &-right {
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    &:last-child {
      margin-bottom: 0;
    }
  }
  &.app-track-bar-text-top {
    .app-track-bar-item {
      position: relative;
      .text {
        position: absolute;
        top: 0;
        right: 0;
        text-align: right;
      }
    }
  }
  &.app-track-bar-default {
    width: 100%;
    height: 100%;
    padding: 10px;
    .name {
      font-size: 12px;
      line-height: 18px;
      width: calc(100% - 100px);
      height: 18px;
    }
    .core {
      width: 100%;
      display: flex;
      align-items: center;
      .track {
        flex: 1;
        width: 100%;
        height: 8px;
        border-radius: 8px;
        background-color: #f4f5fe;
        overflow: hidden;
        .bar {
          height: 100%;
          width: 0;
          transition: width 0.3s;
        }
      }
      .text {
        width: 50px;
        font-size: 12px;
        margin-left: 10px;
      }
    }
  }
  //报告要用大的
  &.app-track-bar-large {
    width: 500px;
    height: auto;
    padding: 10px;
    .name {
      font-size: 14px;
      line-height: 24px;
      width: calc(100% - 100px);
      height: 24px;
    }
    .core {
      width: 100%;
      display: flex;
      align-items: center;
      .track {
        flex: 1;
        width: 100%;
        height: 12px;
        border-radius: 12px;
        background-color: #f4f5fe;
        overflow: hidden;
        .bar {
          height: 100%;
        }
      }
      .text {
        width: 100px;
        font-size: 14px;
        margin-left: 12px;
        color: #3374eb;
      }
    }
  }
}
</style>

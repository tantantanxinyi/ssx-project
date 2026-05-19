<template>
  <div
    class="app-clustering-map-warpper"
    ref="warpperRef"
    :class="{ fullscreen: isFullscreen }"
  >
    <div
      class="tool-box h-[44px] flex justify-end py-[10px] pr-[4px]"
      v-if="!loading"
    >
      <img
        src="@/assets/images/fullscreen.png"
        width="24"
        height="24"
        class="cursor-pointer hover:opacity-70"
        v-if="!isFullscreen"
        @click="toggleFullscreen(true)"
      />
      <img
        src="@/assets/images/exit-fullscreen.png"
        width="24"
        height="24"
        class="cursor-pointer hover:opacity-70"
        v-else
        @click="toggleFullscreen(false)"
      />
    </div>
    <div
      class="w-full app-clustering-map-warpper-scroll use-scrollbar"
      :style="{ '--height': canvasHeight * scale + 'px' }"
      ref="scrollRef"
    >
      <div
        class="app-clustering-map"
        :style="{
          '--scale': scale,
          '--width': canvasWidth + 'px',
          '--height': dynamicCanvasHeight + 'px',
          '--padding-top': canvasPaddingTop + 'px',
          '--padding-bottom': canvasPaddingBottom + 'px'
        }"
        v-if="!loading"
      >
        <div class="app-clustering-map-core" :style="style">
          <div class="app-clustering-map-core-group" :style="groupStyle">
            <!--为可以可以手动换行 使用v-html实现-->
            <div
              class="app-clustering-map-core-group-item"
              v-for="(item, index) in filteredData"
              :key="item.name"
              :style="itemStyle(index)"
              v-html="item.name"
            ></div>

            <div
              class="app-clustering-map-core-group-line"
              v-for="(item, index) in filteredData"
              :key="item.name"
              :style="lineStyle(index)"
            ></div>
          </div>
          <div class="app-clustering-map-core-btn-group" :style="btnGroupStyle">
            <div
              v-for="(item, index) in filteredData"
              :key="item.name"
              :ref="
                (el) => {
                  el && (btnRefs[index] = el);
                }
              "
              class="app-clustering-map-core-btn-group-item"
              :class="{
                active: activeList.includes(index),
                disabled: item.children?.length === 0
              }"
              :style="btnStyle(index)"
              @click="handleClick(index)"
            ></div>
            <div
              v-for="(item, index) in filteredData"
              :key="item.name"
              :style="lineGroupesStyle(index)"
              class="current-line-group"
              v-show="activeList.includes(index)"
            >
              <lineGroup
                :line-height="lineHeight"
                :dataType="dataType"
                :data="item.children"
                :path-width="currentLineGroupesStyle[index]?.pathWidth"
                :direction="currentLineGroupesStyle[index]?.direction"
                :text-width="
                  isFullscreen
                    ? currentLineGroupesStyle[index]?.textWidth || 150
                    : 150
                "
              />
            </div>
          </div>
          <div class="app-clustering-map-core-logo"></div>
          <div class="app-clustering-map-core-title-warpper" v-if="title">
            <div class="app-clustering-map-core-title-warpper-padding">
              <div class="app-clustering-map-title">{{ title }}</div>
            </div>
          </div>
        </div>
      </div>
      <app-loading v-else height="100%" />
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, ref, watch, onMounted, onUnmounted } from "vue";
import lineGroup from "./lineGroup.vue";
import { useResize } from "@/hooks/useResize";
const props = defineProps({
  data: {
    type: Array,
    default: () => []
  },
  title: {
    type: String,
    default: ""
  },
  loading: {
    type: Boolean,
    default: true
  },
  dataType: {
    //0 百分比  1 数量
    type: String,
    default: "0"
  },
  type: {
    //展示方式 0 风琴  1 全部
    type: Number,
    default: 0
  },
  opened: {
    //type为1时 是否默认展开
    type: Boolean,
    default: false
  },
  height: {
    type: Number,
    default: 600
  }
});

const warpperRef = ref();
const scale = ref(1);

const itemWidth = 70;
const groupWidth = 530;
const btnGroupWidth = 600;
const fullscreenBtnHeight = 44;
const btnWidth = 24;
const lineHeight = 20;
const canvasWidth = 1100;
const canvasHeight = ref(props.height);
const dynamicCanvasHeight = ref(canvasHeight.value);
const canvasPaddingTop = ref(0);
const canvasPaddingBottom = ref(0);
const activeList = ref([]);
const btnRefs = ref([]);
const isFullscreen = ref(false);

const currentLineGroupesStyle = ref([]);
const windowWidth = ref(window.innerWidth);
const textWidths = ref({});

const filteredData = computed(() => {
  return props.data.filter((item) => item.children?.length > 0);
});

const style = computed(() => {
  return {
    "--width": btnGroupWidth + "px"
  };
});

const groupStyle = computed(() => {
  return {
    "--width": groupWidth + "px",
    "--margin": btnGroupWidth / 2 - groupWidth / 2 + "px"
  };
});

const btnGroupStyle = computed(() => {
  return {
    "--width": btnGroupWidth + "px",
    "--margin": 0
  };
});

const itemStyle = computed(() => {
  const angle = 360 / filteredData.value.length;
  const innerWidth = groupWidth - itemWidth;
  //-90 是为了 调整起始位置  默认情况 第一条应该在0 度位置，调整为-90度位置
  return (index) => {
    const rotate = (angle * index + 270) % 360;
    const radian = (rotate * Math.PI) / 180;
    const x = Math.cos(radian) * (innerWidth / 2) + innerWidth / 2;
    const y = Math.sin(radian) * (innerWidth / 2) + innerWidth / 2;
    return {
      "--width": itemWidth + "px",
      "--left": x + "px",
      "--top": y + "px"
    };
  };
});

const btnStyle = computed(() => {
  const angle = 360 / filteredData.value.length;
  const innerWidth = btnGroupWidth - btnWidth;
  //-90 是为了 调整起始位置  默认情况 第一条应该在0 度位置，调整为-90度位置
  return (index) => {
    const rotate = (angle * index + 270) % 360;
    const radian = (rotate * Math.PI) / 180;
    const x = Math.cos(radian) * (innerWidth / 2) + innerWidth / 2;
    const y = Math.sin(radian) * (innerWidth / 2) + innerWidth / 2;
    return {
      "--width": btnWidth + "px",
      "--height": btnWidth + "px",
      "--left": x + "px",
      "--top": y + "px",
      "--left-num": x,
      "--top-num": y,
      "--rotate-num": rotate
    };
  };
});

const lineStyle = computed(() => {
  const angle = 360 / filteredData.value.length;
  return (index) => {
    return {
      "--rotate": ((angle * index + 270) % 360) + "deg"
    };
  };
});

const getLineGroupStyle = (style) => {
  let translateY = "-50%";
  let left = style.left + btnWidth / 2;
  if (style.direction === "top") {
    translateY = "-100%";
  } else if (style.direction === "bottom") {
    translateY = "0%";
  } else if (style.direction === "left") {
    left = style.left - btnWidth / 2;
  }
  return {
    top: style.top + btnWidth / 2 + "px",
    left: left + "px",
    "--translateY": translateY
  };
};

const lineGroupesStyle = computed(() => {
  return (index) => {
    let style =
      currentLineGroupesStyle.value && currentLineGroupesStyle.value[index];
    if (!style) {
      return {};
    }
    return getLineGroupStyle(style);
  };
});

const getBtnStyle = (target, index) => {
  const style = getComputedStyle(target);
  const top = Number(style.getPropertyValue("--top-num"));
  const left = Number(style.getPropertyValue("--left-num"));
  const rotate = Number(style.getPropertyValue("--rotate-num"));
  const childSize = filteredData.value[index].children?.length || 0;
  const height = (childSize + 1) * lineHeight;
  const pathWidth = 100;
  let result = {
    top: 0,
    left: 0,
    rotate: 0,
    direction: "right",
    height: height,
    pathWidth: pathWidth,
    textWidth: 150
  };
  const r = btnGroupWidth / 2;
  const diffPathWidth = r * (1 - Math.abs(Math.cos((rotate * Math.PI) / 180)));
  //右半区间
  if ((rotate > 270 && rotate <= 360) || (rotate < 90 && rotate >= 0)) {
    result = {
      top,
      left,
      rotate,
      direction: "right",
      height: height,
      pathWidth: pathWidth + diffPathWidth
    };
  } else if (rotate > 90 && rotate < 270) {
    result = {
      top,
      left: left + btnWidth / 2,
      rotate,
      direction: "left",
      height: height,
      pathWidth: pathWidth + diffPathWidth - btnWidth / 2
    };
  } else if (rotate === 270) {
    result = {
      top,
      left,
      rotate,
      direction: "top",
      height: height,
      pathWidth: pathWidth + r
    };
  } else if (rotate === 90) {
    result = {
      top,
      left,
      rotate,
      direction: "bottom",
      height: height,
      pathWidth: pathWidth + r
    };
  }
  return result;
};

const calculateTextWidths = () => {
  if (!isFullscreen.value || !btnRefs.value.length) return;
  textWidths.value = {};
  btnRefs.value.forEach((btn, index) => {
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const style = getComputedStyle(btn);
    const rotate = Number(style.getPropertyValue("--rotate-num"));
    let direction = "right";
    if ((rotate > 270 && rotate <= 360) || (rotate < 90 && rotate >= 0)) {
      direction = "right";
    } else if (rotate > 90 && rotate < 270) {
      direction = "left";
    } else if (rotate === 270) {
      direction = "top";
    } else if (rotate === 90) {
      direction = "bottom";
    }
    const pathWidth = currentLineGroupesStyle.value[index]?.pathWidth || 100;
    let availableWidth = 150;
    switch (direction) {
      case "right":
        // 右侧可用宽度 = 屏幕宽度 - 按钮右侧 - 路径宽度 - 边距
        availableWidth = windowWidth.value - rect.right - pathWidth - 40;
        break;
      case "left":
        // 左侧可用宽度 = 按钮左侧 - 路径宽度 - 边距
        availableWidth = rect.left - pathWidth - 40;
        break;
      case "top":
      case "bottom":
        availableWidth = windowWidth.value / 2 - pathWidth - 40;
        break;
    }
    const maxWidth = Math.min(windowWidth.value * 0.4, 500);
    textWidths.value[index] = Math.max(150, Math.min(availableWidth, maxWidth));
    if (currentLineGroupesStyle.value[index]) {
      currentLineGroupesStyle.value[index].textWidth = textWidths.value[index];
    }
  });
};

const handleClick = (index) => {
  const length = filteredData.value[index].children?.length || 0;
  if (length === 0) {
    return;
  }
  if (activeList.value.includes(index)) {
    activeList.value = activeList.value.filter((item) => item !== index);
  } else {
    if (props.type === 0) {
      activeList.value = [];
    }
    activeList.value.push(index);
  }
  nextTick(() => {
    calcMaxWarpperHeight();
  });
};

const calcMaxWarpperHeight = () => {
  if (!isFullscreen.value) {
    canvasHeight.value = props.height;
  } else {
    canvasHeight.value = window.innerHeight - fullscreenBtnHeight;
  }
  let topHeight = 0;
  let bottomHeight = 0;
  let diff = Math.max(0, (canvasHeight.value - btnGroupWidth) / 2);
  currentLineGroupesStyle.value.forEach((item, index) => {
    if (activeList.value.includes(index)) {
      const { direction, height, top } = item;
      if (direction === "top") {
        topHeight = Math.max(topHeight, height - diff);
      } else if (direction === "bottom") {
        bottomHeight = Math.max(bottomHeight, height - diff);
      } else if (top < btnGroupWidth / 2) {
        //上半部分
        topHeight = Math.max(topHeight, height / 2 - top - diff);
      } else {
        //下半部分
        bottomHeight = Math.max(
          bottomHeight,
          Math.max(height / 2 - top, btnGroupWidth) - btnGroupWidth
        );
      }
    }
  });
  topHeight = Math.max(0, topHeight - btnWidth / 2);
  bottomHeight = Math.max(0, bottomHeight - btnWidth / 2);
  canvasPaddingTop.value = topHeight;
  canvasPaddingBottom.value = bottomHeight;
  dynamicCanvasHeight.value =
    canvasHeight.value + canvasPaddingTop.value + canvasPaddingBottom.value;
};

const calcLineStyle = () => {
  currentLineGroupesStyle.value = [];
  btnRefs.value.forEach((item, index) => {
    currentLineGroupesStyle.value.push(getBtnStyle(item, index));
  });
  if (isFullscreen.value) {
    calculateTextWidths();
  }
  if (props.opened) {
    activeList.value = filteredData.value
      .filter((item) => item.children?.length > 0)
      .map((_item, index) => index);
  }
};

const toggleFullscreen = (flag) => {
  isFullscreen.value = flag;
  nextTick(() => {
    handleResize();
    calcMaxWarpperHeight();
    if (flag) {
      calculateTextWidths();
    }
    if (!isFullscreen.value) {
      warpperRef.value.scrollIntoView();
    }
  });
};

const handleWindowResize = () => {
  windowWidth.value = window.innerWidth;
  calculateTextWidths();
};

const handleResize = () => {
  scale.value = Math.min(warpperRef.value.offsetWidth / canvasWidth, 1);
  if (isFullscreen.value) {
    calculateTextWidths();
  }
};

watch(
  () => isFullscreen.value,
  () => {
    nextTick(() => {
      if (isFullscreen.value) {
        calculateTextWidths();
      }
    });
  }
);

onMounted(() => {
  window.addEventListener("resize", handleWindowResize);
});

onUnmounted(() => {
  window.removeEventListener("resize", handleWindowResize);
});

useResize(warpperRef, handleResize);

watch(
  () => props.loading,
  (newVal) => {
    if (!newVal) {
      nextTick(() => {
        handleResize();
        calcLineStyle();
        calcMaxWarpperHeight();
      });
    }
  }
);
</script>

<style lang="scss" scoped>
.app-clustering-map-warpper {
  width: 100%;
  background-color: rgba(255, 255, 255, 0.5);
  padding-bottom: 10px;
  &.fullscreen {
    background-color: #fff;
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: 999;
  }
  &-scroll {
    height: var(--height);
    overflow-y: auto;
    overflow-x: hidden;
  }
}
.app-clustering-map {
  width: var(--width);
  min-height: var(--height);
  padding-top: var(--padding-top);
  padding-bottom: var(--padding-bottom);
  //transform: scale(var(--scale));
  zoom: var(--scale);
  transform-origin: 50% 50%;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  &-core {
    width: var(--width);
    height: var(--width);
    background-image: url("@/assets/images/clustering-map/bg.png");
    background-size: 100% 100%;
    position: relative;
    // top: 50%;
    // left: 50%;
    // transform: translate(-50%, -50%);
    &-logo {
      z-index: 3;
      width: 116px;
      height: 116px;
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background-image: url("@/assets/images/clustering-map/logo.png");
      background-size: 100% 100%;
    }
    &-title-warpper {
      width: 300px;
      height: 300px;
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      display: flex;
      justify-content: center;
      z-index: 10;
      &-padding {
        //为了让高度自适应
        position: absolute;
        width: 254px;
        padding: 10px;
        background: rgba(251, 251, 253, 0.8);
        border: 1px solid #bcd3ff;
        border-radius: 6px;
        box-shadow: 0px 5px 0px 0px #cce1ff;
        margin-top: 210px;
        opacity: 0;
        transition: all 0.3s ease-in-out;
      }
      &:hover {
        .app-clustering-map-core-title-warpper-padding {
          opacity: 1;
        }
      }
    }
    .app-clustering-map-title {
      max-height: 40px;
      line-height: 20px;
      font-size: 14px;
      color: #1b2337;
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      overflow: hidden;
    }
    &-group {
      width: var(--width);
      height: var(--width);
      position: absolute;
      top: var(--margin);
      left: var(--margin);
      z-index: 2;
      user-select: none;
      &-item {
        position: absolute;
        width: var(--width);
        height: var(--width);
        padding: 16px 8px;
        background: linear-gradient(180deg, #379cf8, #316cf2);
        border-radius: 50%;
        color: #fff;
        display: flex;
        align-items: center;
        justify-content: center;
        text-align: center;
        font-size: 15px;
        left: var(--left);
        top: var(--top);
        z-index: 3;
      }
      &-line {
        position: absolute;
        width: 214px;
        height: 15px;
        transform: rotate(var(--rotate));
        transform-origin: 0 50%;
        background-image: url("@/assets/images/clustering-map/blue.png");
        background-size: 100% 100%;
        top: calc(50% - 15px);
        left: 50%;
        z-index: 2;
      }
    }

    &-btn-group {
      position: absolute;
      width: var(--width);
      height: var(--width);
      top: var(--margin);
      left: var(--margin);
      z-index: 3;
      &-item {
        width: var(--width);
        height: var(--height);
        border-radius: 50%;
        position: absolute;
        left: var(--left);
        top: var(--top);
        background-image: url("@/assets/images/clustering-map/btn-close.png");
        background-size: 100% 100%;
        cursor: pointer;
        z-index: 10;
        &.disabled {
          cursor: not-allowed;
          opacity: 0.5;
        }
        &.active {
          background-image: url("@/assets/images/clustering-map/btn-open.png");
        }
      }
    }
  }
  .current-line-group {
    position: absolute;
    background-repeat: no-repeat;
    z-index: 1;
    transform: translateY(var(--translateY));
    * {
      user-select: none;
    }
  }
}
</style>

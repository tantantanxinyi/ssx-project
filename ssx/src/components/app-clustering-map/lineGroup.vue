<template>
  <div class="line-group" :class="cls">
    <svg :width="svgWidth" :height="height" class="line-group-path">
      <g fill="none" v-for="(item, index) in pathList" :key="index">
        <path
          :d="item.d"
          :stroke="strokeColor"
          stroke-linecap="round"
          stroke-dasharray="2,2"
          fill="none"
        ></path>
        <circle :cx="item.x" :cy="item.y" r="3" :fill="strokeColor" />
      </g>
    </svg>
    <div
      class="line-group-list"
      :style="{
        '--width': textWidth + 'px',
        '--lineHeight': lineHeight + 'px'
      }"
    >
      <div
        v-for="(item, index) in props.data"
        :key="index"
        class="line-group-item"
      >
        <span :title="item.name">{{ item.name }}</span>
        <span>{{ dataType === "0" ? item.ratio : item.count }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";
const props = defineProps({
  data: {
    type: Array,
    default: () => []
  },
  pathWidth: {
    type: Number,
    default: 100
  },
  textWidth: {
    type: Number,
    default: 150
  },
  direction: {
    type: String,
    default: "right"
  },
  lineHeight: {
    type: Number,
    default: 20
  },
  dataType: {
    type: String,
    default: "0"
  },
  strokeColor: {
    type: String,
    default: "#08C3D0"
  }
});

const height = computed(() => {
  return (props.data?.length || 0) * props.lineHeight;
});

const cls = computed(() => {
  return props.direction;
});

const svgWidth = computed(() => {
  if (["top", "bottom"].includes(props.direction)) {
    return props.pathWidth;
  }
  return props.pathWidth;
});

const calculateSineBasedControlPoints = (
  startPoint,
  endPoints,
  amplitude = 100
) => {
  const controlPoints = [];
  const firstX = endPoints[0].x;
  const midX = (startPoint.x + firstX) / 2;
  // 计算Y坐标范围和中间值
  const yValues = endPoints.map((p) => p.y);
  const minY = Math.min(...yValues);
  const maxY = Math.max(...yValues);
  const midY = (minY + maxY) / 2;

  endPoints.forEach((endPoint) => {
    // 计算归一化的位置 (-1 到 1)
    const normalizedPos = (endPoint.y - midY) / ((maxY - minY) / 2 || 1);
    // 使用正弦函数计算Y偏移，确保对称
    const sineOffset = Math.sin((normalizedPos * Math.PI) / 2) * amplitude;
    controlPoints.push({
      x: midX,
      y: midY + sineOffset
    });
  });

  return controlPoints;
};

const pathList = computed(() => {
  if (props.data.length) {
    const startPoint = {
      x: 0,
      y: height.value / 2
    };
    if (props.direction === "top") {
      startPoint.y = height.value;
    } else if (props.direction === "bottom") {
      startPoint.y = 0;
    }
    const endPoints = [];
    for (let t = 0; t < props.data.length; t++) {
      const x = props.pathWidth - 6;
      const y = (t + 0.5) * props.lineHeight;
      endPoints.push({
        x,
        y
      });
    }
    const controlPoints = calculateSineBasedControlPoints(
      startPoint,
      endPoints,
      props.data.length * 10
    );
    return controlPoints.map((cp, index) => {
      return {
        d: `M ${startPoint.x} ${startPoint.y} Q ${cp.x} ${cp.y} ${endPoints[index].x} ${endPoints[index].y}`,
        x: endPoints[index].x,
        y: endPoints[index].y
      };
    });
  }
  return [];
});
</script>

<style lang="scss" scoped>
.line-group {
  display: flex;

  &.right,
  &.top,
  &.bottom {
    flex-direction: row;
    .line-group-item {
      width: 100%;
      display: flex;
      flex-direction: row;
      flex-wrap: nowrap;
      padding-left: 4px;
      span:nth-child(1) {
        flex: 1;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        padding-left: 4px;
      }
      span:nth-child(2) {
        flex-shrink: 0;
        color: #08c3d0;
        margin-left: 4px;
        //右边有滚动条
        padding-right: 20px;
      }
      &:hover {
        color: #005f73;
        transition: all 0.3s;
        background: rgba(8, 195, 208, 0.3);
        span:nth-child(2) {
          color: #005f73;
        }
      }
    }
  }
  &.left {
    flex-direction: row-reverse;
    transform: translateX(-100%);
    .line-group-path {
      //反转
      transform: scaleX(-1);
    }
    .line-group-item {
      width: 100%;
      display: flex;
      flex-direction: row;
      flex-wrap: nowrap;
      padding-left: 4px;
      span:nth-child(1) {
        flex: 1;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        padding-left: 10px;
      }
      span:nth-child(2) {
        flex-shrink: 0;
        color: #08c3d0;
        margin-left: 4px;
        padding-right: 4px;
      }
      &:hover {
        color: #005f73;
        transition: all 0.3s;
        background: rgba(8, 195, 208, 0.3);
        span:nth-child(2) {
          color: #005f73;
        }
      }
    }
  }
  &-list {
    width: var(--width);
    height: 100%;
    font-size: 14px;
    line-height: var(--lineHeight);
    overflow: hidden;
  }
}
</style>

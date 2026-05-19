<template>
  <div class="row-count" v-if="maxCount !== 0">
    <div class="count">
      <div class="text">{{ count }}</div>
      <!---用最大值占位，保证所有值都可以放下-->
      <div class="max-count">{{ maxCount }}</div>
    </div>
    <div class="row" :style="style">
      <div class="bar" :style="barStyle"></div>
    </div>
  </div>
  <div class="row-count" v-else>
    <div class="center">0</div>
  </div>
</template>

<script setup name="RowCount">
import { toRefs, computed } from "vue";
const props = defineProps({
  maxCount: {
    type: Number,
    default: 0
  },
  count: {
    type: Number,
    default: 0
  },
  color: {
    type: String,
    default: "#ccc"
  },
  height: {
    type: String,
    default: "12px"
  }
});

const { maxCount, count, color, height } = toRefs(props);

const widthRadio = computed(() => {
  return count.value / maxCount.value;
});

const style = computed(() => {
  return {
    height: height.value
  };
});

const barStyle = computed(() => {
  return {
    width: `${widthRadio.value * 100}%`,
    backgroundColor: color.value
  };
});
</script>

<style lang="scss" scoped>
.row-count {
  display: flex;
  align-items: center;
  .count {
    flex: 1;
    white-space: nowrap;
    margin-right: 8px;
    position: relative;
    .max-count {
      visibility: visible;
      color: transparent;
      line-height: 20px;
    }
    .text {
      position: absolute;
      width: 100%;
      line-height: 20px;
      text-align: right;
    }
  }
  .row {
    width: 100%;
    display: flex;
    align-items: center;
  }
  .bar {
    height: 6px;
    border-radius: 3px;
  }
  .center {
    margin: 0 auto;
  }
}
</style>

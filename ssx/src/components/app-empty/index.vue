<template>
  <div class="app-empty" :class="cls" :style="style">
    <img src="@/assets/images/no-data.png" />
    <div class="text" v-if="text">{{ text }}</div>
  </div>
</template>

<script setup>
import { computed } from "vue";
const props = defineProps({
  text: {
    type: String,
    default: "暂无数据"
  },
  absolute: {
    type: Boolean,
    default: false
  },
  minHeight: {
    type: String,
    default: "200px"
  }
});
const cls = computed(() => {
  if (props.absolute) {
    return ["absolute"];
  }
});

const style = computed(() => {
  return {
    minHeight: props.minHeight
  };
});
</script>

<style lang="scss" scoped>
.app-empty {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  color: #a8abb2;
  .text {
    padding: 0 10px;
  }
  &.absolute {
    width: 100%;
    height: 100%;
    position: absolute;
    top: 0;
    left: 0;
    z-index: 99;
  }
}
</style>

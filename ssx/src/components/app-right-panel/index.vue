<template>
  <div class="app-right-panel" :class="cls" :style="{ height: height }">
    <slot></slot>
  </div>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  aiBackground: {
    type: Boolean,
    default: true
  },
  height: {
    type: String,
    default: "100%"
  }
});

const cls = computed(() => {
  let res = [];
  if (props.aiBackground) {
    res.push(`ai-background`);
  }
  return res;
});
</script>

<style lang="scss" scoped>
.app-right-panel {
  width: 390px;
  // height: 100%;
  padding: 20px;
  border-radius: 20px;
  box-shadow: 0px 0px 10px 0px rgba(38, 38, 79, 0.1);
  background-color: rgba(255, 255, 255, 0.6);
  &.ai-background {
    background: url("@/assets/images/ai-assistant-bg.png") top center no-repeat;
    background-size: 100% 100%;
  }
}
</style>

<template>
  <div class="app-chart-panel" ref="panelRef">
    <div class="app-chart-panel-title">
      <span class="flex-1">{{ title }}</span>
      <div class="flex-shrink-0">
        <slot name="top-right"> </slot>
      </div>
    </div>
    <div class="app-chart-panel-warpper">
      <div class="app-chart-panel-warpper-slot" v-show="!loading">
        <slot></slot>
      </div>
      <app-loading v-if="loading" />
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useResize } from "@/hooks/useResize";
const emit = defineEmits(["resize"]);
const props = defineProps({
  title: {
    type: String,
    required: true
  },
  height: {
    type: String,
    default: "100%"
  },
  width: {
    type: String,
    default: "100%"
  },
  loading: {
    type: Boolean,
    default: false
  }
});
const panelRef = ref();
useResize(
  panelRef,
  () => {
    emit("resize");
  },
  10
);
</script>

<style lang="scss" scoped>
.app-chart-panel {
  padding: 10px;
  display: flex;
  flex-direction: column;
  box-shadow: 0 0 10px rgba(32, 29, 94, 0.1);
  position: relative;
  &-title {
    height: 20px;
    line-height: 20px;
    flex-shrink: 0;
    margin-bottom: 10px;
    display: flex;
    justify-content: space-between;
  }
  &-warpper {
    flex: 1;
    overflow: hidden;
    &-slot {
      width: 100%;
      height: 100%;
    }
  }
}
</style>

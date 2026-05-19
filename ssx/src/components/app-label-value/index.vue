<template>
  <div class="app-label-value">
    <span class="label" :style="{ width: labelWidth }">{{ label }}：</span>
    <slot name="value" :value="value">
      <span class="value">{{ value }}</span>
    </slot>
  </div>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  label: {
    type: String,
    required: true
  },
  value: {
    type: [String, Number],
    default: ""
  },
  width: {
    type: [String, Number],
    default: "140px"
  }
});

const labelWidth = computed(() => {
  if (typeof props.width === "number") {
    return `${props.width}px`;
  }
  return props.width;
});
</script>

<style lang="scss" scoped>
.app-label-value {
  display: inline-flex;
  align-items: center;

  .label {
    color: #333;
    flex-shrink: 0;
    margin-right: 4px;
    text-align: right;
  }

  .value {
    color: #333;
  }
}
</style>

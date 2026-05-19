<template>
  <div class="app-ellipsis" :class="cls" :style="style">
    <slot></slot>
  </div>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  mutil: {
    type: Boolean,
    default: false
  },
  row: {
    type: Number,
    default: 3
  },
  maxWidth: {
    type: String,
    default: "100%"
  }
});

const cls = computed(() => {
  let cls = [];
  if (props.mutil) {
    cls.push("app-ellipsis-mutil");
  } else {
    cls.push("app-ellipsis-single");
  }
  return cls;
});

const style = computed(() => {
  if (props.mutil) {
    return {
      "--app-ellipsis-row": props.row,
      "max-width": props.maxWidth
    };
  } else {
    return {
      "max-width": props.maxWidth
    };
  }
});
</script>

<style lang="scss" scoped>
.app-ellipsis {
  &-single {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    word-break: keep-all;
  }
  &-mutil {
    display: -webkit-box;
    text-overflow: ellipsis;
    overflow: hidden;
    -webkit-line-clamp: var(--app-ellipsis-row);
    -webkit-box-orient: vertical;
  }
}
</style>

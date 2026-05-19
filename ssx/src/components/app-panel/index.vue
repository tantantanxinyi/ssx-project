<template>
  <div class="app-panel" :class="cls" ref="panelRef">
    <div
      class="app-panel-title"
      v-if="$slots.title || title || $slots['top-right']"
      :style="{ padding: titlePadding, height: titleHeight }"
    >
      <div class="normal-title" :class="titleCls">
        <slot name="title">
          <span v-show="title">{{ title }}</span>
        </slot>
      </div>
      <div class="top-right">
        <slot name="top-right"></slot>
      </div>
    </div>
    <template v-if="trigger === 'v-if'">
      <div v-if="showSlot" class="app-panel-body">
        <slot></slot>
      </div>
    </template>
    <template v-else>
      <div v-show="showSlot" class="app-panel-body">
        <slot></slot>
      </div>
    </template>
    <app-loading v-if="loading" :height="loadingHeight" />
    <app-empty v-if="!loading && empty" :min-height="emptyHeight" />
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import { useResize } from "@/hooks/useResize";
const emit = defineEmits(["resize"]);
const props = defineProps({
  title: {
    type: String
  },
  titlePadding: {
    type: String,
    default: "0"
  },
  titleHeight: {
    type: String,
    default: "24px"
  },
  useBoldTitle: {
    type: Boolean,
    default: true
  },
  useBg: {
    type: Boolean,
    default: true
  },
  bgColor: {
    type: String,
    default: "#fff"
  },
  empty: {
    type: Boolean,
    default: false
  },
  loading: {
    type: Boolean,
    default: false
  },
  trigger: {
    type: String,
    default: "v-if"
  },
  titlePosition: {
    type: String,
    default: "start",
    validator: (val) => {
      return ["start", "center", "end"].includes(val);
    }
  },
  loadingHeight: {
    type: String,
    default: "200px"
  },
  emptyHeight: {
    type: String,
    default: "200px"
  },
  shadow: {
    type: Boolean,
    default: false
  }
});

const panelRef = ref();
const backgroundColor = computed(() => {
  return props.useBg ? props.bgColor : "transparent";
});

const showSlot = computed(() => {
  return !props.loading && !props.empty;
});

const titleCls = computed(() => {
  let cls = [];
  if (props.titlePosition) {
    cls.push(props.titlePosition);
  }
  if (props.useBoldTitle) {
    cls.push("bold");
  }
  return cls;
});

const cls = computed(() => {
  let cls = [];
  if (props.useBg) {
    cls.push("bg");
  }
  if (props.shadow) {
    cls.push("shadow");
  }
  return cls;
});

const getWidth = () => {
  return panelRef.value.offsetWidth;
};

useResize(panelRef, () => {
  emit("resize");
});

defineExpose({
  getWidth
});
</script>

<style lang="scss" scoped>
.app-panel {
  &-title {
    display: flex;
    margin-bottom: 20px;
    align-items: center;
    .normal-title {
      flex: 1;
      display: flex;
      align-items: center;
      &.start {
        justify-content: flex-start;
      }
      &.center {
        justify-content: center;
      }
      &.end {
        justify-content: flex-end;
      }
      &.bold {
        font-weight: bold;
      }
    }
    .top-right {
      flex-shrink: 0;
      display: flex;
      align-items: center;
    }
  }
  &-body {
    border-radius: 20px;
  }
  &.bg {
    .app-panel-body {
      background-color: v-bind(backgroundColor);
    }
  }
  &.shadow {
    box-shadow: 0 0 10px rgba(32, 29, 94, 0.1);
  }
}
</style>

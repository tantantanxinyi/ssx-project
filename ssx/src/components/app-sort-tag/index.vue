<template>
  <div
    class="app-sort-tag"
    @click="handleClick"
    :class="{ active: status !== 0 }"
  >
    <span class="title">{{ title }}</span>
    <span :class="cls">
      <i class="up"></i>
      <i class="down"></i>
    </span>
  </div>
</template>

<script setup>
import { ref, computed, watch } from "vue";

const emit = defineEmits(["change"]);

const props = defineProps({
  title: {
    type: String,
    required: true
  },
  valueKey: {
    type: String,
    required: true
  },
  value: {
    type: String,
    default: ""
  }
});

const codeValueMap = {
  1: "asc",
  "-1": "desc"
};

const valueCodeMap = {
  asc: 1,
  desc: -1
};

const status = ref(valueCodeMap[props.value] || 0);
const convertValue = computed(() => {
  let value = "";
  if (codeValueMap[status.value]) {
    value = codeValueMap[status.value];
  }
  return value;
});

const handleClick = () => {
  if (!status.value) {
    status.value = -1;
  } else if (status.value === 1) {
    status.value = -1;
  } else if (status.value === -1) {
    status.value = 1;
  }
  emit("change", {
    [props.valueKey]: convertValue.value
  });
};

const cls = computed(() => {
  let cls = ["status"];
  if (status.value === 1) {
    cls.push("status-up");
  } else if (status.value === -1) {
    cls.push("status-down");
  }
  return cls;
});

const reset = () => {
  status.value = 0;
};

watch(
  () => props.value,
  (newVal) => {
    status.value = valueCodeMap[newVal] || 0;
  }
);

defineExpose({
  reset
});
</script>

<style lang="scss" scoped>
.app-sort-tag {
  display: flex;
  align-items: center;
  cursor: pointer;
  user-select: none;
  height: 20px;
  line-height: 20px;
  &.active {
    color: #3374eb;
  }
}
.status {
  display: flex;
  flex-direction: column;
  margin-left: 3px;
  i {
    width: 7px;
    height: 6px;
    background-size: 100% 100%;
    background-position: center center;
    background-repeat: no-repeat;
  }
  .up {
    background-image: url("@/assets/images/up-noSelected.png");
    margin-bottom: 2px;
  }
  .down {
    background-image: url("@/assets/images/down-noSelected.png");
  }
  &.status-up {
    .up {
      background-image: url("@/assets/images/up-selected.png");
    }
    .down {
      background-image: url("@/assets/images/down-noSelected.png");
    }
  }
  &.status-down {
    .up {
      background-image: url("@/assets/images/up-noSelected.png");
    }
    .down {
      background-image: url("@/assets/images/down-selected.png");
    }
  }
}
</style>

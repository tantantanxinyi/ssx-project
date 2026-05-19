<template>
  <app-popover ref="popoverRef">
    <template #label>
      <span v-bind="$attrs" :title="getSelectedLabel">
        <span
          class="max-w-[100px] text-ellipsis overflow-hidden whitespace-nowrap inline-block align-bottom"
          >{{ getSelectedLabel }}</span
        >
        <el-icon :style="{ top: '2px' }"><CaretBottom class="icon" /></el-icon>
      </span>
    </template>
    <div class="options-container">
      <div
        v-for="item in options"
        :key="item[valueKey]"
        :class="{
          'option-item': true,
          disabled: item.disabled,
          active: multiple
            ? isSelected(item[valueKey])
            : modelValue === item[valueKey]
        }"
        @click="handleSelect(item)"
      >
        <span>{{ item[nameKey] }}</span>
        <el-icon
          v-if="multiple && isSelected(item[valueKey])"
          class="check-icon"
        >
          <Check />
        </el-icon>
      </div>
    </div>
  </app-popover>
</template>

<script setup>
import { ref, computed } from "vue";
import { Check } from "@element-plus/icons-vue";
import { CaretBottom } from "@element-plus/icons-vue";

const props = defineProps({
  options: {
    type: Array,
    default: () => []
  },
  modelValue: {
    type: [String, Array],
    default: ""
  },
  multiple: {
    type: Boolean,
    default: false
  },
  label: {
    type: String,
    default: "请选择"
  },
  valueKey: {
    type: String,
    default: "value"
  },
  nameKey: {
    type: String,
    default: "name"
  }
});

const emit = defineEmits([
  "update:modelValue",
  "change",
  "unselected",
  "selected"
]);
const { valueKey, label, nameKey } = props;
const popoverRef = ref(null);

const getSelectedLabel = computed(() => {
  if (props.multiple) {
    return label;
  } else {
    const item = props.options.find(
      (item) => item[valueKey] === props.modelValue
    );
    if (!item || !item[valueKey]) {
      return label;
    } else {
      return item && item[nameKey];
    }
  }
});

const isSelected = (value) => {
  if (!Array.isArray(props.modelValue)) {
    return;
  }
  return props.modelValue.includes(value);
};

const handleSelect = (item) => {
  if (item.disabled) {
    return;
  }
  const value = item[valueKey];
  if (!value) {
    emit("update:modelValue", props.multiple ? [] : "");
    emit("change", props.multiple ? [] : "");
    popoverRef.value.close();
    return;
  }
  if (props.multiple) {
    let newValue = [];
    if (Array.isArray(props.modelValue)) {
      const index = props.modelValue.indexOf(value);
      if (index > -1) {
        //删除已选中
        newValue = props.modelValue.filter((item) => item !== value);
        emit("unselected", value);
      } else {
        //新选中
        emit("selected", value);
        newValue = [...props.modelValue, value];
      }
    } else {
      newValue = [value];
    }
    emit("update:modelValue", newValue);
    emit("change", newValue);
  } else {
    emit("update:modelValue", value);
    emit("change", value);
    popoverRef.value.close();
  }
};
</script>

<style lang="scss" scoped>
.options-container {
  max-height: 300px;
  overflow-y: auto;
}

.option-item {
  padding: 8px 12px;
  cursor: pointer;
  transition: background-color 0.2s;
  display: flex;
  align-items: center;
  justify-content: space-between;
  &:hover {
    background-color: #f0f3fd;
    color: #315efb;
  }

  &.active {
    color: #606266;
    background-color: #fff;
    font-weight: bold;
  }
  &.disabled {
    color: #c4c7ce;
    cursor: not-allowed;
    .check-icon {
      color: #c4c7ce;
    }
  }

  .check-icon {
    font-size: 16px;
    color: #3374eb;
  }
}
</style>

<template>
  <app-popover ref="popoverRef">
    <template #label>
      <span v-bind="$attrs"
        ><span v-show="selectedCount > 0" class="selected-count"
          >已选{{ selectedCount }}个</span
        >{{ label }}
        <el-icon :style="{ top: '2px' }"><CaretBottom class="icon" /></el-icon
      ></span>
    </template>
    <div class="app-label-select-popover">
      <app-label-select
        :defaultCheckedKeys="defaultCheckedKeys"
        @change="handleChange"
      />
    </div>
  </app-popover>
</template>

<script setup>
import { ref, watch } from "vue";
import { CaretBottom } from "@element-plus/icons-vue";
const emit = defineEmits(["change"]);
const props = defineProps({
  defaultCheckedKeys: {
    type: Array,
    default: () => []
  }
});

const label = ref("所有标签组合");
const selectedCount = ref(0);

const handleChange = (selected) => {
  selectedCount.value = selected.length;
  emit("change", selected);
};

watch(
  () => props.defaultCheckedKeys,
  (val) => {
    selectedCount.value = val.length;
  }
);
</script>

<style lang="scss">
.app-label-select-popover {
  max-height: 360px;
  overflow: auto;
}
.selected-count {
  margin-right: 10px;
}
</style>

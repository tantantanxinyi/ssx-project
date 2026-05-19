<template>
  <el-table-column
    :type="type"
    :prop="prop"
    :label="label"
    :width="width"
    :align="align"
    v-bind="$attrs"
  >
    <template #header v-if="$slots.header">
      <slot name="header"></slot>
    </template>
    <template v-slot="scope" v-if="$slots.default">
      <slot :row="scope.row" :index="scope.$index" :page="pageInfo"></slot>
    </template>
  </el-table-column>
</template>

<script setup>
import { inject } from "vue";

defineProps({
  prop: {
    type: String,
    default: ""
  },
  label: {
    type: String,
    default: ""
  },
  width: {
    type: [String, Number],
    default: "auto"
  },
  align: {
    type: String,
    default: "center"
  },
  type: {
    type: String,
    default: "default"
  },
  showOverFlowTooltip: {
    type: Boolean
  }
});

const pageInfo = inject("pageInfo");
</script>

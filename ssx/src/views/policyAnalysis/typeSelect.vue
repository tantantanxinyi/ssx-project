<template>
  <div class="type-select">
    <el-radio-group
      v-bind="$attrs"
      size="small"
      class="custom-radio-group"
      @change="handleChange"
    >
      <el-radio-button label="0">诉求量</el-radio-button>
      <el-radio-button label="1">诉求占比</el-radio-button>
      <el-radio-button label="2">诉求强度</el-radio-button>
    </el-radio-group>
  </div>
</template>

<script setup>
const emit = defineEmits(["change"]);
const handleChange = (val) => {
  emit("change", val);
};
</script>

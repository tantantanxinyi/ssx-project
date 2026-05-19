<template>
  <div class="small-info" :title="tooltip">
    <div>{{ title }}：</div>
    <div class="small-info-content">
      <div
      v-for="(item, index) in filteredData"
      :key="index"
      class="small-info-item"
    >
      {{ index + 1 }}. {{ item }}
    </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  data: {
    type: Array,
    default: () => []
  },
  title: {
    type: String,
    required: true
  },
  realData: {
    type: Array,
    default: () => []
  }
});

const filteredData = computed(() => {
  return (props.data || []).filter(
    (item) => item !== null && item !== undefined && item !== ""
  );
});

const tooltip = computed(() => {
  return `${props.realData.join("\r\n")}`;
});
</script>

<style lang="scss" scoped>
.small-info {
  margin-top: 16px;
  display: flex;
  font-size: 14px;
  color: #808792;
  gap: 8px;
  &-content {
    flex: 1;
  }
  &-item {
    margin-bottom: 10px;
  }
}
</style>

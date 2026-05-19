<template>
  <div class="small-info">
    <div>{{ title }}：</div>
    <div class="small-info-content">
      <div v-for="(item, index) in data" :key="index" class="small-info-item">
        {{ index + 1 }}. {{ item }}
    </div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  data: {
    type: Array,
    default: () => []
  },
  title: {
    type: String,
    required: true
  }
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
    margin-right: 80px;
  }
}
</style>

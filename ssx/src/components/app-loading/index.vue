<template>
  <div class="app-loading" :style="style">
    <el-icon class="is-loading" size="30"><Loading /></el-icon>
    <div v-if="text" class="text">{{ text }}</div>
  </div>
</template>
<script setup>
import { computed } from "vue";

const props = defineProps({
  text: {
    type: String,
    default: "数据加载中……"
  },
  height: {
    type: String,
    default: "200px"
  }
});

const style = computed(() => {
  return {
    height: props.height
  };
});
</script>

<style lang="scss" scoped>
.app-loading {
  font-family: "微软雅黑";
  min-height: 200px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background-color: rgba(255, 255, 255, 0.5);
  color: #a8abb2;
  border-radius: 20px;
  .text {
    margin-top: 10px;
    font-size: 15px;
    text-align: center;
    padding: 0 20px;
  }
}
</style>

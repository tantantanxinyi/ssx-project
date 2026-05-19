<template>
  <div class="app-title">
    <div class="app-title-line"></div>
    <div v-for="item in title" :key="item" class="app-title-item">
      {{ item }}
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  title: {
    type: Array,
    default: () => []
  }
});
</script>

<style lang="scss" scoped>
.app-title {
  width: 100%;
  height: 50px;
  padding: 0 20px;
  display: flex;
  justify-content: start;
  align-items: center;
  font-size: 20px;
  color: #2e69bb;
  font-family: "宋体";
  font-weight: bold;
  &-line {
    margin-top: 10px;
    height: 40px;
    width: 1px;
    background-color: #2e69bb;
    margin-right: 16px;
  }
  &-item {
    height: 24px;
    line-height: 24px;
    margin-top: 26px;
    &:not(:last-child) {
      &:after {
        display: inline-block;
        content: "*";
        color: #2e69bb;
        margin: 0 10px;
        vertical-align: top;
        font-weight: 500;
      }
    }
  }
}
</style>

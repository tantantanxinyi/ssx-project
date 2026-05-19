<template>
  <app-panel title="数据概览">
    <template #top-right>
      <slot name="top-right"></slot>
    </template>
    <div class="app-overview-list" v-if="!loading || data.length">
      <div
        v-for="(item, index) in data"
        :key="index"
        class="app-overview-list-item"
      >
        <div class="name">{{ item.name }}</div>
        <div class="count">{{ item.count }}</div>
        <div class="ratio">({{ dealRatio(item.ratio) }})</div>
      </div>
    </div>
    <app-loading v-else />
  </app-panel>
</template>

<script setup>
const props = defineProps({
  data: {
    type: Array,
    default: () => []
  },
  loading: {
    type: Boolean,
    default: false
  }
});

const dealRatio = (ratio) => {
  let isNegative = ratio.toString().indexOf("-") > -1;
  let value = ratio.toString().replace(/\-/, "");
  let text = "环比";
  if (isNegative) {
    text += "下降";
  } else {
    text += "上升";
  }
  return `${text}${value}`;
};
</script>

<style lang="scss" scoped>
.app-overview-list {
  display: flex;
  &-item {
    flex: 1;
    margin-right: 20px;
    height: 100px;
    background-size: auto 100%;
    background-position: right center;
    background-repeat: no-repeat;
    padding: 15px 0 15px 30px;
    background-color: #fff;
    border-radius: 16px;
    overflow: hidden;
    &:last-child {
      margin-right: 0;
    }
    &:nth-child(1) {
      background-image: url("@/assets/images/overview/1.png");
    }
    &:nth-child(2) {
      background-image: url("@/assets/images/overview/2.png");
    }
    &:nth-child(3) {
      background-image: url("@/assets/images/overview/3.png");
    }
    .name {
      font-size: 15px;
      line-height: 24px;
      margin-bottom: 4px;
    }
    .count {
      font-size: 19px;
      color: #3374eb;
      font-weight: bold;
    }
    .ratio {
      font-size: 12px;
      line-height: 18px;
      color: #808792;
    }
  }
}
</style>

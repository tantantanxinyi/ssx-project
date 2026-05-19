<template>
  <div class="rank-detail-over">
    <div class="rank-detail-over-title">{{ title }}</div>
    <div class="rank-detail-over-core">
      <div class="rank-detail-over-core-text">
        <slot></slot>
      </div>
      <div class="rank-detail-over-btn" @click="handleClick"></div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  title: {
    type: String,
    default: ""
  }
});

const emit = defineEmits(["click"]);

const handleClick = () => {
  emit("click");
};
</script>

<style lang="scss" scoped>
.rank-detail-over {
  width: 100%;
  position: relative;
  background-color: #f4f5fe;
  padding: 10px;
  display: flex;
  min-height: 64px;
  margin: 10px 0;
  &-title {
    width: 120px;
    border-right: 1px solid #dcdfe6;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  &-core {
    padding: 10px 10px 10px 20px;
    flex: 1;
    overflow: hidden;
    &-text {
      width: 100%;
      max-height: 72px;
      line-height: 24px;
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 3;
      overflow: hidden;
    }
  }
  &-btn {
    width: 14px;
    height: 14px;
    position: absolute;
    right: 8px;
    bottom: 8px;
    background: url("@/assets/images/conflict/scale.png") center center
      no-repeat;
    cursor: pointer;
    &:hover {
      background: url("@/assets/images/conflict/scale-hover.png") center center
        no-repeat;
    }
  }
}
</style>

<template>
  <div class="ai-answer">
    <slot></slot>
    <div class="ai-answer-tips">
      <img src="@/assets/images/ai-tips.png" />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.ai-answer {
  position: relative;
  padding: 10px 15px 24px 10px;
  width: 100%;
  border: 1px solid #cbd2dd;
  border-radius: 4px;
  &-tips {
    height: 24px;
    position: absolute;
    bottom: 0;
    right: 0;
    padding: 4px;
    img {
      height: 100%;
    }
  }
}
</style>

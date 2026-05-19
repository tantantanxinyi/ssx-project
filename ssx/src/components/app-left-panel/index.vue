<template>
  <div class="app-left-panel">
    <slot></slot>
  </div>
</template>

<style lang="scss" scoped>
.app-left-panel {
  padding: 20px;
  height: 100%;
  background-color: rgba(255, 255, 255, 0.6);
  border-top-right-radius: 20px;
  border-bottom-right-radius: 20px;
}
</style>

<!--
 * @Author: 张婷婷
 * @Date: 2024-07-12 13:52:00
 * @Description: 
 * @LastEditors: 张婷婷
 * @LastEditTime: 2024-07-26 15:10:44
 * @FilePath: /sfsq/src/views/layout/index.vue
-->
<template>
  <router-view v-slot="{ Component }">
    <keep-alive :include="includes">
      <component :is="Component" :key="$route.name" ref="componentRef" />
    </keep-alive>
  </router-view>
</template>

<script setup>
import { useStore } from "vuex";
import { computed } from "vue";
const store = useStore();
const includes = computed(() => {
  return store.state.keepAlive.keepAliveIncludes;
});
</script>

<style lang="scss" scoped>
.layout {
  width: 100%;
  height: 100%;
}
</style>

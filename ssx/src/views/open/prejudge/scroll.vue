<template>
  <div class="prejudge-top-scroll flex-1 relative overflow-hidden">
    <div
      ref="scrollRef"
      class="prejudge-top-scroll-container absolute top-0 left-0 w-full h-full overflow-auto bg-white z-10"
    >
      <template v-if="data.length">
        <div class="prejudge-top-item" v-for="item in data" :key="item.title">
          <PrejudgeItem
            :question="item.title"
            :answer="item.content"
            :type="item.type"
          />
        </div>
      </template>
      <app-empty v-else />
    </div>
  </div>
</template>

<script setup>
import { nextTick, ref, watch } from "vue";
import PrejudgeItem from "./item.vue";
const props = defineProps({
  data: {
    type: Array,
    default: () => []
  }
});

const scrollRef = ref();

watch(
  () => props.data,
  (val) => {
    nextTick(() => {
      //滚动到最后
      if (val.length && scrollRef.value) {
        const { scrollHeight, clientHeight } = scrollRef.value;
        scrollRef.value.scrollTop = scrollHeight - clientHeight;
      }
    });
  },
  {
    deep: true
  }
);
</script>

<style lang="scss" scoped>
.prejudge-top-scroll-container {
  padding: 0.5rem 0;
}
</style>

<template>
  <div class="quick-question flex">
    <div class="quick-question-scroll flex-1">
      <div
        class="quick-question-scroll-item flex items-center flex-shrink-0"
        v-for="item in data"
        :key="item.knowledgeId"
      >
        <div class="tag" @click="handleClick(item)">
          {{ item.knowledgeName }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  data: {
    type: Array,
    default: () => []
  }
});
const emit = defineEmits(["click"]);
const handleClick = (item) => {
  emit("click", item);
};
</script>

<style lang="scss" scoped>
.quick-question {
  height: 2.25rem;
  &-scroll {
    height: 100%;
    display: flex;
    flex-wrap: nowrap;
    overflow-x: auto;
    scrollbar-width: none !important;
    ::-webkit-scrollbar {
      display: none !important;
      width: 0 !important;
    }
    &-item {
      background-color: #fff;
      height: 100%;
      border-radius: 1.5rem;
      padding: 0 1rem;
      max-width: 8rem;
      margin-right: 0.8rem;
      .tag {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }
  }
}
.is-pc {
  .quick-question {
    height: 3rem;
  }
}
</style>

<template>
  <div class="app-flat-table">
    <div
      v-for="(row, index) in data"
      :key="index"
      class="row-item flex items-start"
    >
      <div
        class="rank w-[24px] h-[24px] mt-[4px] mr-[8px] text-[14px] leading-[24px] bg-[#c9c9c9] text-[#fff] rounded-full text-center"
        :class="getRankCls(index + 1)"
      >
        {{ index + 1 }}
      </div>
      <div class="flex-1 overflow-hidden">
        <div class="text-[14px] row-text">
          <div
            class="overflow-hidden text-ellipsis whitespace-nowrap font-bold"
          >
            <div @click="handleRowClick(row)">
              <slot name="title" :item="row"></slot>
            </div>
          </div>
        </div>
        <div class="flex text-[14px] justify-between row-text">
          <div>
            <slot name="count" :item="row"></slot>
          </div>
          <div class="flex">
            <slot name="bh" :item="row"></slot>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  data: {
    type: Array,
    default: () => []
  }
});

const emit = defineEmits(["row-click"]);

const getRankCls = computed(() => {
  return (index) => {
    if (index === 1) {
      return "!bg-[#FF6249]";
    } else if (index === 2) {
      return "!bg-[#FF8204]";
    } else if (index === 3) {
      return "!bg-[#51C588]";
    } else {
      return "";
    }
  };
});

const handleRowClick = (row) => {
  emit("row-click", row);
};
</script>

<style scoped lang="scss">
.app-flat-table {
  padding: 0 16px 16px;
  .row-item {
    padding: 8px;
    border-bottom: 1px dashed #f1f1f1;
    &:hover {
      background-color: #f9f9f9;
    }
    &:last-child {
      border-bottom: none;
    }
    .row-text {
      line-height: 24px;
    }
  }
}
</style>

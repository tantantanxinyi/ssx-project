<template>
  <app-panel title="数据概览" v-bind="$attrs">
    <div class="grid grid-cols-3 gap-4 py-4">
      <div
        v-for="(item, index) in data"
        :key="index"
        class="flex items-center gap-2"
      >
        <img
          :src="images[index]"
          alt=""
          class="w-[34px] h-[34px] flex-shrink-0"
        />
        <div class="min-w-0 leading-tight">
          <p class="font-bold text-xl" :title="item.count">
            {{ item.count }}
          </p>
          <p class="text-gray">{{ item.value }}</p>
        </div>
      </div>
    </div>
  </app-panel>
</template>

<script setup>
import { toRefs } from "vue";
import sjzl from "@/assets/images/sjzl.png";
import bhtpl from "@/assets/images/bhtpl.png";
import bhltp from "@/assets/images/bhltp.png";

const props = defineProps({
  data: {
    type: Array,
    default: () => []
  }
});

const { data } = toRefs(props);

const images = [sjzl, bhtpl, bhltp];
</script>

<style lang="scss" scoped></style>

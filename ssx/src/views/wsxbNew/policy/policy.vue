<template>
  <div class="w-full h-full flex flex-col">
    <div class="w-full title mb-4">政策原文解析</div>
    <div class="zcyw use-scrollbar">
      <h2 class="text-center">
        {{ title }}
      </h2>
      <SmallInfo title="政策举措" :data="measure2List"></SmallInfo>
      <div class="mt-2" v-html="contentHtml"></div>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";
import SmallInfo from "../../components/smallInfo.vue";

const props = defineProps({
  title: {
    type: String,
    default: ""
  },
  measure2List: {
    type: Array,
    default: []
  },
  content: {
    type: String,
    default: ""
  }
});

const contentHtml = computed(() => {
  return props.content.replace(/\n/g, "<br/>");
});
</script>

<style lang="scss" scoped>
.zcyw {
  width: 100%;
  margin-bottom: 20px;
  overflow: auto;
  padding: 0 20px;
}

.title {
  padding: 20px 30px 0 20px;
  font-weight: 700;
  font-size: 18px;
}

h2 {
  margin: 0;
}

:deep(.small-info-item) {
  margin-right: 20px;
}

// .zcyw::-webkit-scrollbar {
//   width: 6px;
// }
// .zcyw::-webkit-scrollbar-track {
//   background: #f1f1f1;
// }
// .zcyw::-webkit-scrollbar-thumb {
//   background: #ddd;
//   border-radius: 4px;
// }
// .zcyw::-webkit-scrollbar-thumb:hover {
//   background: #cccccc;
// }
</style>

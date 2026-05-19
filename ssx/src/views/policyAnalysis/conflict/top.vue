<template>
  <div class="conflict-panel">
    <app-panel title="关联政策TOP5" :empty="!data.length" :loading="loading">
      <div class="top">
        <app-track-bar
          size="large"
          :data="data"
          name-key="name"
          count-key="countInt"
          width-key="width"
          :gap="10"
          :customColor="customColor"
          use-flag
          text-position="top"
          text-color="#333"
          use-click
          @click="handleClick"
          ref="chartRef"
        />
      </div>
    </app-panel>
  </div>
</template>

<script setup>
import { ref, watch } from "vue";

import { relatedPolicyTop5Api } from "@/api/zcfx";

const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  },
  conflictType: {
    type: String,
    default: ""
  }
});

const emit = defineEmits(["loaded", "click"]);
const chartRef = ref();
const loading = ref(false);
const data = ref([]);

const rankColor = [
  ["#FF6249", "#FFAB71"],
  ["#FF8204", "#FFC670"],
  ["#51C588", "#84E2B8"],
  ["#2083EF", "#38D5FF"]
];

const customColor = (_item, index) => {
  if (index < 3) {
    return rankColor[index];
  } else {
    return rankColor[3];
  }
};

// const newParams = computed(() => {
//   return {
//     ...props.params,
//     conflictType: props.conflictType
//   };
// });

const resetActive = () => {
  chartRef.value && chartRef.value.resetActive();
};

const handleClick = (item) => {
  emit("click", item);
};

watch(
  () => props.params,
  () => {
    //地区和时间改了  需要重置 列表
    resetActive();
    loading.value = true;
    relatedPolicyTop5Api(props.params).then((res) => {
      loading.value = false;
      const list = res.data;
      const max = Math.max.apply(
        null,
        list.map((item) => {
          return item.countInt;
        })
      );
      data.value = res.data.map((item) => {
        return {
          ...item,
          width: (item.countInt / max) * 100
        };
      });
      emit(
        "loaded",
        res.data.map((item) => {
          return item.name;
        })
      );
    });
  },
  {
    immediate: true,
    deep: true
  }
);

defineExpose({
  resetActive
});
</script>

<style lang="scss" scoped>
.conflict-panel {
  height: 320px;
  :deep(.app-panel) {
    height: 100%;
  }
  :deep(.app-panel-body) {
    height: calc(100% - 44px);
    .app-track-bar {
      width: 100%;
    }
  }
  .top {
    padding: 10px 20px;
  }
}
</style>

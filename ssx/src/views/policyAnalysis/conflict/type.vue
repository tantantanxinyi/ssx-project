<template>
  <div class="conflict-panel">
    <app-panel
      title="税费争议类型"
      :empty="!data.length"
      trigger="v-show"
      :loading="loading"
    >
      <app-echarts-pie
        ref="chartRef"
        :data="data"
        value-key="countInt"
        :animation="false"
        :legend="legend"
        :center="center"
        :radius="radius"
        @click="handleChartClick"
      />
    </app-panel>
  </div>
</template>

<script setup>
import { nextTick, ref, watch } from "vue";
import { groupConflictTypeApi } from "@/api/zcfx";
const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  }
});

const emit = defineEmits(["loaded", "click"]);
const chartRef = ref();

const data = ref([]);
const loading = ref(false);
const legend = ref({
  orient: "horizontal",
  x: "center",
  top: "20",
  align: "left",
  itemWidth: 12,
  itemHeight: 12,
  textStyle: {
    padding: [2, 0, 0, 0],
    rich: {}
  }
});

const center = ["50%", "55%"];
const radius = ["40%", "60%"];

const handleChartClick = (data) => {
  if (!chartRef.value) {
    return;
  }
  const { name } = data;
  let text = "";
  let options = chartRef.value.getOption();
  if (!options) {
    return;
  }
  if (options.title[0].text === name) {
    options.title[0].text = "";
  } else {
    options.title[0].text = name;
    options.title[0].top = "165";
    text = name;
  }
  chartRef.value.update(options);
  chartRef.value.getInstacne().dispatchAction({
    type: "downplay"
  });
  chartRef.value.getInstacne().dispatchAction({
    type: "highlight",
    name: name
  });
  emit("click", text);
};

watch(
  () => props.params,
  () => {
    //清空当前选中的冲突类型和关联政策
    handleChartClick({
      name: null
    });
    loading.value = true;
    nextTick(() => {
      groupConflictTypeApi(props.params).then((res) => {
        loading.value = false;
        data.value = res.data;
        emit(
          "loaded",
          res.data.map((item) => {
            return {
              label: item.name,
              value: item.name
            };
          })
        );
      });
    });
  },
  {
    immediate: true,
    deep: true
  }
);
</script>

<style lang="scss" scoped>
.conflict-panel {
  height: 360px;
  :deep(.app-panel) {
    height: 100%;
  }
  :deep(.app-panel-body) {
    height: calc(100% - 44px);
  }
}
</style>

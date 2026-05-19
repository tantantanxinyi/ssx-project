<template>
  <app-chart-panel title="办税阶段" :loading="loading">
    <div class="chart-core" ref="chartRef">
      <div class="item" v-for="(item, index) in data" :key="index">
        <div class="count">{{ item.count }}</div>
        <div class="name">{{ item.name }}</div>
      </div>
    </div>
  </app-chart-panel>
</template>

<script setup>
import { nextTick, ref, watch } from "vue";
import { getBsjdList } from "@/api/sjtj";
import { getData } from "@/hooks/useChartData";
import { useChannelChange } from "@/hooks/useChannelChange";
const emit = defineEmits(["ready"]);
const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  }
});

const data = ref({});
const chartRef = ref();
const loading = ref(false);

const init = () => {
  if (!props.params?.labels) {
    return;
  }
  loading.value = true;
  getBsjdList(props.params).then((res) => {
    data.value = res.data.slice(0, 3);
    loading.value = false;
    nextTick(() => {
      emit("ready");
    });
  });
};

watch(
  () => props.params,
  () => {
    init();
  },
  {
    deep: true,
    immediate: true
  }
);
const getChartInfo = (includeImage = true) => {
  if (includeImage) {
    return getData(chartRef, data);
  } else {
    return data.value;
  }
};

useChannelChange(init);

defineExpose({
  getChartInfo
});
</script>

<style lang="scss" scoped>
.chart-core {
  width: 100%;
  height: 100%;
  display: flex;
  padding: 30px 0;
  .item {
    flex: 1;
    &:nth-child(1) {
      background: url("@/assets/images/bq.png") center bottom no-repeat;
      color: rgba(252, 171, 56);
    }
    &:nth-child(2) {
      background: url("@/assets/images/bz.png") center bottom no-repeat;
      color: rgba(51, 116, 235);
    }
    &:nth-child(3) {
      background: url("@/assets/images/bh.png") center bottom no-repeat;
      color: rgba(33, 176, 227);
    }
    div {
      text-align: center;
    }
    .count {
      font-size: 20px;
      font-weight: bold;
    }
    .name {
      font-size: 12px;
    }
  }
}
</style>

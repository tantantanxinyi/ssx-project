<template>
  <app-chart-panel title="企业划型" :loading="loading">
    <div class="chart-core">
      <span class="item" v-for="(item, index) in data" :key="index">
        <span class="name">{{ item.name }}</span>
        <span class="count">{{ item.count }}</span>
      </span>
    </div>
    <div class="chart-core chart-core2" ref="chartRef">
      <span class="item" v-for="(item, index) in data" :key="index">
        <span class="name">{{ item.name }}</span>
        <span class="count">{{ item.count }}</span>
      </span>
    </div>
  </app-chart-panel>
</template>

<script setup>
import { ref, watch, nextTick } from "vue";
import { getQyhxList } from "@/api/sjtj";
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
  getQyhxList(props.params).then((res) => {
    data.value = res.data;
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
useChannelChange(init);
const getChartInfo = (includeImage = true) => {
  if (includeImage) {
    return getData(chartRef, data);
  } else {
    return data.value;
  }
};

defineExpose({
  getChartInfo
});
</script>

<style lang="scss" scoped>
.chart-core {
  width: 100%;
  height: 100%;
  background: url("@/assets/images/qyhx.png") center bottom no-repeat;
  position: relative;
  .item {
    font-size: 12px;
    position: absolute;
    background: radial-gradient(
      rgba(51, 122, 235, 0),
      rgba(51, 128, 235, 0.16)
    );
    border: 1px solid #3374eb;
    border-radius: 3px;
    padding: 6px 4px;
    &:nth-child(1) {
      top: 10px;
      left: 15%;
    }
    &:nth-child(2) {
      top: 10px;
      right: 15%;
    }
    &:nth-child(3) {
      top: 60px;
      left: 8%;
    }
    &:nth-child(4) {
      top: 60px;
      right: 8%;
    }
    .name {
      margin-right: 4px;
    }
    .count {
      color: #3374eb;
    }
  }
  &.chart-core2 {
    width: 350px;
    height: 240px;
  }
}
</style>

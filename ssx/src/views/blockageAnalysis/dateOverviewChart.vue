<template>
  <app-date-line-panel
    :data="data"
    :panel-props="{
      title: '诉求量趋势图',
      loading: loading,
      empty: !data.length,
      trigger: 'v-show'
    }"
    :colorList="colorList"
    useDateChange
    useTypeChange
    showLegend
    ref="chartRef"
    x-key="name"
    y-key="countInt"
    @resize="handleResize"
  >
  </app-date-line-panel>
</template>
<script setup>
import { toRefs, ref, watch, computed } from "vue";
import { useChannelChange } from "@/hooks/useChannelChange";
const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  },
  requestFn: {
    type: Function,
    required: true
  },
  type: {
    type: String,
    default: ""
  }
});

const { params, requestFn, type } = toRefs(props);
const emits = defineEmits(["reload", "getData"]);
const chartRef = ref();
const data = ref([]);
const loading = ref(false);
let currentRequestId = 0;
const handleResize = () => {
  chartRef.value.resize();
};

const getChartName = computed(() => {
  let name = "总";
  if (type.value === "ddfx") {
    name = "堵点";
  } else if (type.value === "ydsj") {
    name = "异动";
  }
  return `${name}诉求量`;
});

const colorList = ref([
  {
    color: "#3374EB",
    barColor: ["rgba(119,196,255,0.50)", "rgba(119,196,255,0.00)"]
  }
]);

const init = () => {
  emits("reload");
  data.value = [];
  loading.value = true;
  const requestId = ++currentRequestId;
  requestFn
    .value(params.value)
    .then((res) => {
      if (requestId !== currentRequestId) {
        return;
      }
      emits("getData", res.data);
      const resData = res.data || [];
      if (resData && resData.length) {
        data.value = [
          {
            data: resData || [],
            name: getChartName.value
          }
        ];
      }
      loading.value = false;
    })
    .catch((error) => {
      if (requestId !== currentRequestId) {
        return;
      }
      loading.value = false;
      console.error("请求失败:", error);
    });
};

watch(
  () => params.value,
  () => {
    init();
  },
  {
    immediate: true,
    deep: true
  }
);

useChannelChange(init);
</script>

<style lang="scss" scoped>
.qs-warpper {
  height: 240px;
}
</style>

<template>
  <app-date-line-panel
    :loading="loading"
    :panel-props="panelProps"
    :data="data"
    :useDateChange="useDateChange"
    showLegend
    x-key="name"
    y-key="countInt"
    ref="chartRef"
    :grid="grid"
    use-month-label-color
    useTypeChange
    @resize="handleResize"
  />
</template>
<script setup>
import { onMounted, toRefs, ref, computed, nextTick } from "vue";
import { getTrendsApi } from "@/api/ddfx";
const emit = defineEmits(["getData"]);
const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  },
  title: {
    type: String,
    default: "诉求量趋势图"
  },
  useBg: {
    type: Boolean,
    default: true
  },
  useDateChange: {
    type: Boolean,
    default: false
  },
  grid: {
    type: Object,
    default: () => {}
  }
});

const { params } = toRefs(props);
const chartRef = ref();
const data = ref([]);
const loading = ref(false);

const panelProps = computed(() => {
  return {
    title: props.title,
    empty: !data.value.length,
    useBg: props.useBg,
    loadingHeight: "100%",
    trigger: "v-show"
  };
});

const handleResize = () => {
  chartRef.value.resize();
};

const setData = (resData) => {
  data.value = [
    {
      data: resData || [],
      color: "#3374EB",
      name: "总诉求量",
      barColor: ["rgba(73,158,237,0.00)", "rgba(73,158,237,0.6)"]
    }
  ];
};

onMounted(() => {
  loading.value = true;
  getTrendsApi(params.value).then((res) => {
    const resData = res.data || [];
    nextTick(() => {
      setData(resData);
    });
    emit("getData", resData);
    loading.value = false;
  });
});
</script>

<style lang="scss" scoped>
.qs-warpper {
  height: 240px;
}
</style>

<template>
  <app-date-line-panel
    :data="data"
    :panel-props="{
      title: '诉求量趋势图',
      loading: loading,
      empty: !data.length,
      trigger: 'v-show'
    }"
    :useDateChange="useDateChange"
    showLegend
    ref="chartRef"
    x-key="name"
    y-key="countInt"
    @resize="handleResize"
  >
  </app-date-line-panel>
</template>
<script setup>
import { onMounted, toRefs, ref } from "vue";
import { wtfxSql, dateTrendsSolve, getDateTrendsUnSolve } from "@/api/wtfx";

const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  },
  useDateChange: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(["requested"]);
const { params } = toRefs(props);
const loading = ref(false);
const chartRef = ref();
const data = ref([]);

const handleResize = () => {
  chartRef.value.resize();
};

const getData = async () => {
  loading.value = true;
  try {
    const res = await wtfxSql(params.value);
    const res2 = await dateTrendsSolve(params.value);
    const res3 = await getDateTrendsUnSolve(params.value);
    const resData = res.data || [];
    const res2Data = res2.data || [];
    const res3Data = res3.data || [];

    const solveMap = new Map(res2Data.map((item) => [item.name, item]));
    const unSolveMap = new Map(res3Data.map((item) => [item.name, item]));

    const unKnowData = resData.map((item) => {
      const name = item.name;
      const total = item.countInt;
      const solved = solveMap.get(name);
      const unSolved = unSolveMap.get(name);
      const solvedInt = solved.countInt;
      const unSolvedInt = unSolved.countInt;
      const countInt = total - solvedInt - unSolvedInt;
      return {
        name,
        countInt,
        count: String(countInt)
      };
    });
    data.value = [
      {
        name: "诉求总量",
        data: resData
      },
      {
        name: "已解决诉求量",
        data: res2Data
      },
      {
        name: "未解决诉求量",
        data: res3Data || []
      },
      {
        name: "未知",
        data: unKnowData
      }
    ];
    emit("requested", resData, res2Data, res3Data);
  } catch (e) {
    console.log(e);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  getData();
});
</script>

<style lang="scss" scoped>
.qs-warpper {
  height: 300px;
}
</style>

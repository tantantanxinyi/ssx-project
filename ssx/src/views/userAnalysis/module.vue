<template>
  <app-panel title="各模块访问情况">
    <div class="bg-white rounded-[20px] p-[20px]" v-if="data.length">
      <table class="table">
        <colgroup>
          <col width="175" />
          <col width="175" />
          <col width="175" />
          <col width="175" />
          <col width="150" />
          <col width="150" />
        </colgroup>
        <thead>
          <tr>
            <th colspan="4">模块名称</th>
            <th>用户访问量</th>
            <th>用户使用量</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in data" :key="item.moduleName">
            <td
              :rowspan="getRowspan(0, item.moduleName[0], index)"
              v-if="shouldShow(0, item.moduleName[0], index)"
            >
              {{ item.moduleName[0] }}
            </td>
            <td
              :rowspan="getRowspan(1, item.moduleName[1], index)"
              v-if="shouldShow(1, item.moduleName[1], index)"
            >
              {{ item.moduleName[1] || "" }}
            </td>
            <td
              :rowspan="getRowspan(2, item.moduleName[2], index)"
              v-if="shouldShow(2, item.moduleName[2], index)"
            >
              {{ item.moduleName[2] || "" }}
            </td>
            <td
              :rowspan="getRowspan(3, item.moduleName[3], index)"
              v-if="shouldShow(3, item.moduleName[3], index)"
            >
              {{ item.moduleName[3] || "" }}
            </td>
            <td :class="getVisitCountClass(item.visitedCount)">
              {{ item.visitedCount.toFormat() }}
            </td>
            <td :class="getUseCountClass(item.useCount)">
              {{ item.useCount.toFormat() }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <app-empty v-else />
  </app-panel>
</template>

<script setup>
import { watch, ref } from "vue";

const props = defineProps({
  data: {
    type: Array,
    default: () => []
  }
});

const mergeMap = ref([]);
const visitedCountMap = ref({});
const useCountMap = ref({});

const mergeData = (tableData, colNum) => {
  let mergeMap = {};
  let currentName = "";
  tableData.forEach((item, index) => {
    const name = item[colNum];
    if (name) {
      if (!currentName) {
        mergeMap[name] = [index, index];
        currentName = name;
      } else {
        if (name === currentName) {
          mergeMap[name][1] = index;
        } else {
          mergeMap[name] = [index, index];
          currentName = name;
        }
      }
    }
  });
  return mergeMap;
};

const mergeDataBatch = (tableData) => {
  const c1 = mergeData(tableData, 0);
  const c2 = mergeData(tableData, 1);
  const c3 = mergeData(tableData, 2);
  const c4 = mergeData(tableData, 3);
  mergeMap.value = [c1, c2, c3, c4];
};

const getRowspan = (colIndex, name, rowNum) => {
  const col = mergeMap.value[colIndex];
  const range = col[name];
  if (range && range.length) {
    if (range[0] === rowNum) {
      return range[1] - range[0] + 1;
    }
  }
  return 1;
};

const shouldShow = (colIndex, name, rowNum) => {
  const col = mergeMap.value[colIndex];
  const range = col[name];
  if (range && range.length) {
    if (range[0] < rowNum && rowNum <= range[1]) {
      return false;
    }
  }
  return true;
};

const getMaxAndMinVisitCount = (data) => {
  let max = 0;
  let min = Number.MAX_SAFE_INTEGER;
  data.forEach((item) => {
    max = Math.max(max, item.visitedCount);
    min = Math.min(min, item.visitedCount);
  });
  return { max, min };
};

const getMaxAndMinUseCount = (data) => {
  let max = 0;
  let min = Number.MAX_SAFE_INTEGER;
  data.forEach((item) => {
    max = Math.max(max, item.useCount);
    min = Math.min(min, item.useCount);
  });
  return { max, min };
};

const getVisitCountClass = (count) => {
  // if (count === visitedCountMap.value.max && visitedCountMap.value.max !== 0) {
  //   return "text-red";
  // }
  // if (count === visitedCountMap.value.min) {
  //   return "text-green-500";
  // }
  return "";
};

const getUseCountClass = (count) => {
  // if (count === useCountMap.value.max && useCountMap.value.max !== 0) {
  //   return "text-red";
  // }
  // if (count === useCountMap.value.min) {
  //   return "text-green-500";
  // }
  return "";
};

watch(
  () => props.data,
  () => {
    mergeDataBatch(
      props.data.map((item) => {
        return item.moduleName;
      })
    );
    visitedCountMap.value = getMaxAndMinVisitCount(props.data);
    useCountMap.value = getMaxAndMinUseCount(props.data);
  },
  {
    immediate: true
  }
);
</script>

<style lang="scss" scoped>
.table {
  width: 100%;
  border-collapse: collapse;
  tr,
  td,
  th {
    border: 1px solid #cbd2dd;
  }
  th,
  td {
    line-height: 24px;
    padding: 10px;
    text-align: center;
  }
  th {
    background-color: #f4f8ff;
    line-height: 35px;
  }
}
</style>

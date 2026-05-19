<template>
  <div class="policy-overview">
    <app-loading v-if="loading" />
    <div v-if="title && !loading">
      <h1>
        {{ title }}
      </h1>
      <SmallInfo :data="params.measuresName" title="政策举措" />
      <table class="table" v-if="tableData.length">
        <tbody>
          <tr v-for="(item, index) in tableData" :key="index">
            <td
              v-for="(td, index2) in item"
              :key="index2"
              :rowspan="td.rowspan"
              :style="{
                textAlign: td.deep === tableColumnsNum ? 'left' : 'center'
              }"
            >
              {{ td.content }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <app-empty v-if="!title && !loading" />
  </div>
</template>

<script setup>
import { getTaxFileMindMapApi } from "@/api/zcfx";
import { flattenTree } from "@/utils/labels";
import { ref, watch } from "vue";
import SmallInfo from "./smallInfo.vue";
import { resolveTree } from "@/utils/tree";
const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  }
});
const title = ref("");
const tableData = ref([]);
const tableColumnsNum = ref(0);
const loading = ref(false);
const getChildNum = (child = {}) => {
  let count = 0;
  const getNum = (children = []) => {
    children.forEach((child) => {
      if (child?.children?.length > 0) {
        getNum(child.children);
      } else {
        count += 1;
      }
    });
  };
  if (child?.children?.length) {
    getNum(child.children);
  } else {
    count = 1;
  }
  return count;
};

const getTableInfo = (children = []) => {
  let maxDeep = 0;
  const getDeep = (children, currentDeep = 1) => {
    children.forEach((child) => {
      child.deep = currentDeep;
      child.rowspan = getChildNum(child);
      //还有子节点的情况
      if (child?.children?.length > 0) {
        getDeep(child.children, currentDeep + 1);
      } else {
        if (maxDeep < currentDeep) {
          maxDeep = currentDeep;
        }
      }
    });
  };
  //删除 不足三级的数据
  //children = resolveTree(children);
  getDeep(children);
  const flattenData = flattenTree(children);
  let lastDeep = -1;
  let lastRowIndex = -1;
  let result = [];
  flattenData.forEach((item) => {
    const { deep } = item;
    if (deep <= lastDeep || lastDeep === -1) {
      lastRowIndex += 1;
      if (!result[lastRowIndex]) {
        result[lastRowIndex] = [];
      }
    }
    lastDeep = deep;
    result[lastRowIndex].push(item);
  });
  return {
    columnsNum: maxDeep,
    data: result
  };
};

const getList = (mainTitle) => {
  tableData.value = [];
  loading.value = true;
  getTaxFileMindMapApi(mainTitle).then((data) => {
    loading.value = false;
    let datas = data.data;
    if (datas && datas.length) {
      let children = datas[0].children;
      const tableInfo = getTableInfo(children);
      title.value = datas[0].content;
      tableData.value = tableInfo.data;
      tableColumnsNum.value = tableInfo.columnsNum;
    }
  });
};

watch(
  () => props.params,
  (val) => {
    getList(val.mainTitle);
  },
  { immediate: true }
);
</script>

<style lang="scss" scoped>
.policy-overview {
  height: 100%;
  overflow: auto;
  h1 {
    font-size: 24px;
    color: #1b2337;
    line-height: 33px;
    margin-bottom: 15px;
    text-align: center;
  }
  .subTitle {
    font-size: 14px;
  }
  .table {
    margin-top: 16px;
    width: 100%;
    border-collapse: collapse;
    tr,
    td {
      border: 1px solid #ddd;
    }
    td {
      min-width: 120px;
      padding: 8px;
    }
  }
}
</style>

<template>
  <div>
    <el-table
      ref="tableRef"
      :data="tableData"
      :span-method="arraySpanMethod"
      border
    >
      <el-table-column prop="firstLevel" label="一级分类" align="center" />
      <el-table-column prop="secondLevel" label="二级分类" align="center" />
      <el-table-column prop="firstTotal" label="一级分类合计" align="center" />
      <el-table-column prop="secondTotal" label="二级分类合计" align="center" />
    </el-table>
  </div>
</template>

<script setup>
import { ref, computed, nextTick } from "vue";

const props = defineProps({
  data: {
    type: Array,
    default: () => []
  }
});

const tableRef = ref();
const transformData = originalData => {
  let id = 1;
  return originalData.flatMap(item => {
    return item.subList.map(subItem => ({
      id: id++,
      firstLevel: item.name,
      secondLevel: subItem.name,
      firstTotal: item.countInt,
      secondTotal: subItem.countInt
    }));
  });
};

const tableData = computed(() => {
  nextTick(() => {
    tableRef.value.doLayout();
  });
  return transformData(props.data);
});

// 合并单元格方法
const arraySpanMethod = ({ row, _column, rowIndex, columnIndex }) => {
  // 获取当前行的firstLevel值
  const currentFirstLevel = row.firstLevel;

  // 计算具有相同firstLevel的行数
  const sameFirstLevelRows = tableData.value.filter(
    (item, index) => index <= rowIndex && item.firstLevel === currentFirstLevel
  ).length;

  // 如果是第一列或第三列
  if (columnIndex === 0 || columnIndex === 2) {
    // 如果是该分类的第一行
    if (sameFirstLevelRows === 1) {
      // 计算该分类总共有多少行
      const span = tableData.value.filter(
        item => item.firstLevel === currentFirstLevel
      ).length;
      return {
        rowspan: span,
        colspan: 1
      };
    } else {
      return {
        rowspan: 0,
        colspan: 0
      };
    }
  }
};
</script>

<style scoped lang="scss">
:deep(.el-table) {
  --el-table-border-color: #000;
  --el-table-border: 1px solid var(--el-table-border-color);
  font-size: 16px;
  color: rgb(51, 51, 51);
  font-family: -apple-system, BlinkMacSystemFont, Segoe UI, Roboto,
    Helvetica Neue, Arial, Noto Sans, sans-serif, Apple Color Emoji,
    Segoe UI Emoji, Segoe UI Symbol, Noto Color Emoji;
}
:deep(.el-scrollbar__view) {
  display: block !important;
}

:deep(.el-table thead) {
  color: #000;
}

:deep(.el-table td.el-table__cell),
:deep(.el-table th.el-table__cell) {
  border-right: var(--el-table-border);
}

:deep(.el-scrollbar__bar) {
  display: none;
}

:deep(
    .el-table--enable-row-hover .el-table__body tr:hover > td.el-table__cell
  ) {
  background-color: #fff;
}
</style>

<template>
  <app-panel title="纳税人缴费人意见建议">
    <app-table :table-data="data" use-page use-loading>
      <app-table-column label="序号" align="center" :width="120">
        <template #default="{ page, index }">
          {{ page.pageSize * (page.pageNum - 1) + index + 1 }}
        </template>
      </app-table-column>
      <app-table-column prop="appealPeopleName" label="诉求人名称" :width="240">
        <template #default="scope">
          {{ scope.row.appealPeopleName }}
        </template>
      </app-table-column>
      <app-table-column
        prop="appealPeopleName"
        label="意见建议内容"
        align="left"
      >
        <template #default="scope">
          {{ scope.row.adviceContent }}
        </template>
      </app-table-column>
    </app-table>
  </app-panel>
</template>

<script setup>
const props = defineProps({
  data: {
    type: Array,
    default: () => []
  }
});
</script>

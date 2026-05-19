<template>
  <app-panel
    title="纳税人缴费人意见建议"
    :empty="!tableData.length"
    :loading="loading"
  >
    <div class="table-warpper">
      <app-table ref="tableRef" :table-data="tableData" use-page>
        <app-table-column label="序号" align="center" :width="120">
          <template #default="{ page, index }">
            {{ page.pageSize * (page.pageNum - 1) + index + 1 }}
          </template>
        </app-table-column>
        <app-table-column prop="claimantName" label="诉求人名称" :width="240" />
        <app-table-column
          prop="suggestionContent"
          label="意见建议内容"
          align="left"
        />
      </app-table>
    </div>
  </app-panel>
</template>

<script setup>
import { onMounted, toRefs, ref } from "vue";
import { getOpinionApi } from "@/api/ddfx";
const emit = defineEmits(["getData"]);
const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  }
});

const { params } = toRefs(props);
const tableData = ref([]);
const loading = ref(false);

onMounted(() => {
  loading.value = true;
  getOpinionApi(params.value).then((res) => {
    tableData.value = res.data;
    loading.value = false;
    emit("getData", tableData.value);
  });
});
</script>

<style lang="scss" scoped>
.table-warpper {
  padding: 15px 20px;
  width: 100%;
}
</style>

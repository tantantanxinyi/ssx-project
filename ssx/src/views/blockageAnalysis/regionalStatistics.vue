<template>
  <app-panel title="区域统计">
    <template #top-right>
      <el-button
        type="primary"
        plain
        size="small"
        @click="handleExport"
        :disabled="
          !tableData.length || !hasMenuPerm(moduleList.srfx.ddfx.download)
        "
        >导出</el-button
      >
    </template>
    <div class="table">
      <app-table
        ref="tableRef"
        size="large"
        use-page
        useApi
        use-loading
        :request-fn="dataPreviewGroupAreaApi"
        :request-params="params"
        @getData="getData"
      >
        <app-table-column
          label="地域"
          prop="name"
          align="center"
          :width="240"
        />
        <app-table-column prop="count" label="总诉求量" />
        <app-table-column prop="blockageCount" label="堵点诉求量" />
        <app-table-column prop="blockagePersonCount">
          <template #header
            >堵点诉求户数
            <el-tooltip
              content="按各地域去重统计，存在同一户纳税人在不同地域发起诉求情况"
            >
              <el-icon color="#3374EB" :size="16" class="ml-1 align-[-2px]">
                <warning />
              </el-icon> </el-tooltip
          ></template>
        </app-table-column>
      </app-table>
    </div>
  </app-panel>
</template>

<script setup>
import { toRefs, ref, watch, nextTick } from "vue";
import {
  dataPreviewGroupAreaApi,
  downloadDataPreviewGroupAreaApi
} from "@/api/ddfx";
import { useChannelChange } from "@/hooks/useChannelChange";
import { moduleList } from "@/utils";
import { hasMenuPerm } from "@/utils/perm";

const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  }
});

const { params } = toRefs(props);
const emits = defineEmits(["reload", "getData"]);
const tableData = ref([]);
const tableRef = ref();

const handleQuery = () => {
  emits("reload");
  nextTick(() => {
    tableRef.value && tableRef.value.reload();
  });
};

const getData = (data) => {
  tableData.value = data;
  emits("getData", tableData.value);
};

const handleExport = () => {
  downloadDataPreviewGroupAreaApi("堵点分析-区域分组统计", params.value);
};

watch(
  () => params.value,
  () => {
    handleQuery();
  },
  {
    deep: true,
    immediate: true
  }
);

useChannelChange(handleQuery);
</script>

<style lang="scss" scoped>
.table {
  height: 200px;
  overflow: auto;
  padding: 15px 20px;
  width: 100%;
}
</style>

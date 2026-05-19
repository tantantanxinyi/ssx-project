<template>
  <app-panel title="诉求原因" :empty="!tableData.length" :loading="loading">
    <div class="causes-table">
      <app-table
        ref="tableRef"
        :table-data="tableData"
        @row-click="handleRowClick"
      >
        <app-table-column
          label="序号"
          type="index"
          align="center"
          :width="120"
        />
        <app-table-column
          prop="name"
          label="诉求原因描述"
          show-overflow-tooltip
        >
          <template #default="scope">
            <div class="name ellipsis">
              {{ scope.row.taxpayerDemandReason }}
            </div>
          </template>
        </app-table-column>
      </app-table>
    </div>
    <ChatDialog
      v-model="visible"
      :labels="labels"
      :chat-list="chatList"
      :question="question"
      :timeRange="timeRange"
    />
  </app-panel>
</template>

<script setup>
import { onMounted, toRefs, ref, computed } from "vue";
import ChatDialog from "./chatDialog.vue";
import { top20Jlgd } from "@/api/wtfx";
const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  }
});
const emit = defineEmits(["requested"]);
const { params } = toRefs(props);
const tableData = ref([]);
const loading = ref(false);

const visible = ref(false);
const chatList = ref([]);
const question = ref("");
const labels = ref([]);
const timeRange = ref({
  startTime: "",
  endTime: ""
});

const handleRowClick = (item) => {
  chatList.value = item.dialogList;
  question.value = item.questionContent;
  let newLabels = item.labels || [];
  if (item.location) {
    labels.value = newLabels.concat([item.location]);
  } else {
    labels.value = newLabels;
  }
  timeRange.value = {
    startTime: item.serviceStartTime || "",
    endTime: item.serviceEndTime || ""
  };
  visible.value = true;
};

onMounted(async () => {
  loading.value = true;
  try {
    const res = await top20Jlgd({
      ...params.value,
      pageSize: 10,
      pageNum: 1,
      orderKey: "serviceStartTime",
      orderType: "desc"
    });
    if (res.data && res.data.length) {
      tableData.value = res.data.slice(0, 10);
    }
    emit("requested", tableData.value);
  } catch (error) {
    console.error(error);
  } finally {
    loading.value = false;
  }
});
</script>

<style lang="scss" scoped>
.causes-table {
  overflow: auto;
  padding: 15px 20px;
  .name {
    text-align: left;
    &.dd {
      color: #f00;
      &:after {
        content: "(堵点)";
      }
    }
  }
}
:deep(.el-table__row) {
  cursor: pointer;
}
</style>

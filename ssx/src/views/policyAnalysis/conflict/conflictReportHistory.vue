<template>
  <app-tabs>
    <app-tab-pane label="我的分析"
      ><History
        :business-type="reportTypeCtfx"
        v-bind="$attrs"
        ref="historyRef"
      />
    </app-tab-pane>
    <app-tab-pane label="AI助手">
      <app-ai />
    </app-tab-pane>
  </app-tabs>
</template>

<script setup>
import { ref } from "vue";
import { reportTypeCtfx } from "@/utils/common";
import History from "@/views/intelligentAnalysis/history.vue";

const historyRef = ref();
const refreshHistory = () => {
  historyRef.value.refresh();
};

defineExpose({
  refreshHistory
});
</script>

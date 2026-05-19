<template>
  <app-tabs>
    <app-tab-pane label="我的分析">
      <History
        :business-type="reportTypeZnzj"
        v-bind="$attrs"
        ref="historyRef"
      />
    </app-tab-pane>
    <!-- <app-tab-pane label="AI助手">
      <app-ai :type="1" />
    </app-tab-pane> -->
  </app-tabs>
</template>

<script setup>
import { ref } from "vue";
import { reportTypeZnzj } from "@/utils/common";
import History from "@/views/intelligentAnalysis/history.vue";

const historyRef = ref();
const refresh = () => {
  historyRef.value.refresh();
};

defineExpose({
  refresh
});
</script>

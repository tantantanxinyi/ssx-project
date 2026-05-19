<template>
  <app-container
    use-back
    :use-channel="false"
    :title="['知识管理', '我的文档']"
  >
    <app-tabs v-model="active">
      <app-tab-pane label="我的报告" :name="0">
        <MyReport v-if="requestedMap['0']" />
      </app-tab-pane>
      <app-tab-pane label="共享报告" :name="1">
        <ShareReport v-if="requestedMap['1']" />
      </app-tab-pane>
      <app-tab-pane label="我的资料" :name="2">
        <SpecialReports v-if="requestedMap['2']" />
      </app-tab-pane>
    </app-tabs>
  </app-container>
</template>

<script setup>
import { ref, watch } from "vue";
import MyReport from "./myReport.vue";
import ShareReport from "./shareReport.vue";
import SpecialReports from "./specialReports.vue";
defineOptions({
  name: "Document"
});
const active = ref(0);
const requestedMap = ref({
  0: false,
  1: false
});

watch(
  () => active.value,
  (val) => {
    if (!requestedMap.value[val]) {
      requestedMap.value[val] = true;
    }
  },
  {
    immediate: true
  }
);
</script>

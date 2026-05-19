<template>
  <app-right-panel :ai-background="aiBackground">
    <div class="intel-right">
      <app-tabs v-model="active">
        <app-tab-pane label="我的分析" :name="0">
          <History
            ref="historyRef"
            @detail="handleHistoryDetail"
            v-if="requestMap[0]"
          />
        </app-tab-pane>
        <app-tab-pane label="共享分析" :name="1">
          <ShareHistory
            ref="shareHistoryRef"
            @detail="handleShareHistoryDetail"
            v-if="requestMap[1]"
          />
        </app-tab-pane>
        <app-tab-pane label="人机协同" :name="2">
          <app-ai :question="keyword" :type="1" v-bind="$attrs" />
        </app-tab-pane>
        <app-tab-pane label="AI助手" :name="3">
          <app-ai />
        </app-tab-pane>
      </app-tabs>
    </div>
  </app-right-panel>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import History from "./history.vue";
import ShareHistory from "./shareHistory.vue";
const emit = defineEmits(["detail", "share-detail"]);
const props = defineProps({
  keyword: {
    type: String,
    default: ""
  }
});

const requestMap = ref({ 0: false, 1: false });
const historyRef = ref();
const shareHistoryRef = ref();

const active = ref(0);

const aiBackground = computed(() => {
  return active.value === 3 || active.value === 2;
});

const refreshHistory = () => {
  historyRef.value.refresh();
};

const refreshShareHistory = () => {
  shareHistoryRef.value.refresh();
};

const handleHistoryDetail = (item) => {
  emit("detail", item);
};

const handleShareHistoryDetail = (item) => {
  emit("share-detail", item);
};

watch(
  () => active.value,
  (val) => {
    if (requestMap.value[1] && val === 1) {
      shareHistoryRef.value.refresh();
    }
    if (!requestMap.value[val]) {
      requestMap.value[val] = true;
    }
  },
  {
    immediate: true
  }
);

defineExpose({
  refreshHistory
});
</script>

<style lang="scss" scoped>
.intel-right {
  height: 100%;
  width: 350px;
}
</style>

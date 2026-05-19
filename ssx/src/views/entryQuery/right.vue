<template>
  <app-right-panel ai-background>
    <div class="intel-right">
      <app-tabs v-model="active">
        <app-tab-pane label="人机协同" :name="0">
          <app-ai
            :question="keyword"
            :type="1"
            v-bind="$attrs"
            :default-tags="defaultTags"
            :use-default-tags="useDefaultTags"
          />
        </app-tab-pane>
        <app-tab-pane label="实时聚类" :name="2" v-if="useClustering">
          <ClusteringResult
            :params="cluseteringParams"
            :uuid="cluseteringUuid"
            @clustering-report="handleReport"
            @clustering-finished="handleFinished"
            @clustering-error="handleError"
            ref="clusteringResultRef"
          />
        </app-tab-pane>
        <app-tab-pane label="AI助手" :name="1">
          <app-ai />
        </app-tab-pane>
      </app-tabs>
    </div>
  </app-right-panel>
</template>

<script setup>
import { ref, nextTick } from "vue";
import ClusteringResult from "@/views/clustering/clusteringResult.vue";

const emit = defineEmits([
  "detail",
  "clustering-report",
  "clustering-finished"
]);
const props = defineProps({
  keyword: {
    type: String,
    default: ""
  },
  useClustering: {
    type: Boolean,
    default: false
  },
  cluseteringParams: {
    type: Object,
    default: () => {}
  },
  cluseteringUuid: {
    type: String,
    default: ""
  },
  defaultTags: {
    type: Array,
    default: () => []
  },
  useDefaultTags: {
    type: Boolean,
    default: false
  }
});

const clusteringResultRef = ref();
const active = ref(0);

const handleReport = (data) => {
  emit("clustering-report", data);
};

const handleFinished = () => {
  emit("clustering-finished");
};

const handleError = () => {
  emit("clustering-error");
};

const setActive = (act) => {
  active.value = act;
};

const doClustering = () => {
  if (props.useClustering) {
    setActive(2);
    nextTick(() => {
      clusteringResultRef.value.doClustering();
    });
  }
};

const reloadClustering = () => {
  clusteringResultRef.value.reloadClustering();
};

defineExpose({
  setActive,
  doClustering,
  reloadClustering
});
</script>

<style lang="scss" scoped>
.intel-right {
  height: 100%;
  width: 350px;
}
</style>

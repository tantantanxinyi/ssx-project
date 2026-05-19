<template>
  <div class="policy-interpretation">
    <div class="policy-interpretation-tab-type">
      <app-tabs v-model="policyActive" type="card">
        <app-tab-pane label="政策概览" :name="0">
          <PolicyOverview :params="params" v-if="requestedMap['0']" />
        </app-tab-pane>
        <app-tab-pane label="思维导图" :name="1">
          <TaxMindMap :params="params" v-if="requestedMap['1']"></TaxMindMap>
        </app-tab-pane>
        <app-tab-pane label="文件关联" :name="2" v-if="isShow">
          <FileAssociation
            :params="params"
            @requested="handleRequested"
            ref="fileRef"
          />
        </app-tab-pane>
        <app-tab-pane label="文件比对" :name="3" v-if="isShow">
          <FileComparison :params="params" :compareFileList="compareFileList" />
        </app-tab-pane>
      </app-tabs>
    </div>
  </div>
</template>
<script setup>
import { nextTick, ref, watch } from "vue";
import PolicyOverview from "./policyOverview.vue";
import FileComparison from "./fileComparison.vue";
import FileAssociation from "./fileAssociation.vue";
import TaxMindMap from "./taxMindMap.vue";
const props = defineProps({
  params: {
    type: Object,
    required: true
  }
});
const policyActive = ref(0);
const isShow = ref(true);
const fileRef = ref();
const requestedMap = ref({
  0: false,
  1: false,
  2: false,
  3: false
});

const compareFileList = ref([]);

const handleRequested = (data) => {
  if (!data.length) {
    isShow.value = false;
  }
  compareFileList.value = data;
  nextTick(() => {
    fileRef.value && fileRef.value.resize();
  });
};

//当切换到对应的tab后才 初始化tab的内容
watch(
  () => policyActive.value,
  (val) => {
    if (!requestedMap.value[val]) {
      requestedMap.value[val] = true;
    }
    if (val === 2) {
      nextTick(() => {
        fileRef.value && fileRef.value.resize();
      });
    }
  },
  {
    immediate: true
  }
);
</script>

<style lang="scss" scoped>
.policy-interpretation {
  height: 100%;
  background-color: white;
  border-radius: 20px;
  padding: 16px;
  &-tab-type {
    height: 100%;
    :deep(.el-tabs) {
      height: 100%;
      display: flex;
      flex-direction: column;

      .el-tabs__content {
        flex: 1;
        min-height: 0;
        overflow: hidden;

        .el-tab-pane {
          height: 100%;
        }
      }
    }
    :deep(.el-tabs__header) {
      border-bottom: none;
      display: flex;
    }
    :deep(.el-tabs__nav-wrap) {
      overflow: visible;
    }
    :deep(.el-tabs__item) {
      font-size: 14px;
      background-color: var(--el-fill-color-blank);
      margin-right: 10px;
      border-radius: 4px;
      border: 1px solid var(--el-border-color-light) !important;
    }
    :deep(.el-tabs--card > .el-tabs__header .el-tabs__nav) {
      border: none;
    }
    :deep(.el-tabs--card > .el-tabs__header .el-tabs__item.is-active) {
      border: 1px solid var(--el-color-primary);
      background-color: var(--el-color-primary);
      color: #fff;
    }
  }
}
</style>

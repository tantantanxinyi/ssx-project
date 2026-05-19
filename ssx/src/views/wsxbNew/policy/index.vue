<template>
  <app-container
    useActBeforeComplaintMenu
    :useBack="false"
    :useChannel="false"
    use-back
    back-home
    :title="['未诉先办', '根据新政策研判']"
  >
    <template #left></template>
    <div class="zc-container">
      <div class="w-full h-full flex flex-col overflow-hidden">
        <div
          class="w-full flex justify-between items-center h-[50px] gap-5 mb-4"
        >
          <div style="flex: 3">
            <app-hot-search
              v-model="keyword"
              @search="handleSerch"
              placeholder="请输入关键字"
              buttonText="查询"
              :useIcon="false"
              :useHistory="false"
              :useSave="false"
            />
          </div>
          <div class="flex items-center justify-end gap-4" style="flex: 2">
            <app-time-popover
              v-model:startTime="startTime"
              v-model:endTime="endTime"
              @change="setParams"
            />
          </div>
        </div>
        <div class="w-full h-full flex gap-5 overflow-auto">
          <div
            class="h-full bg-white rounded-xl pt-5 px-7 policy-left-panel"
            style="height: calc(100% - 6px); flex: 3"
          >
            <PolicyTable :params="params" :request-fn="getPolicyFileListApi" />
          </div>
        </div>
      </div>
    </div>
  </app-container>
</template>

<script setup>
defineOptions({
  name: "WsxbPolicy"
});
import { ref, onMounted } from "vue";
import PolicyTable from "./policyTable.vue";
import { getPolicyFileListApi } from "@/api/wsxb";
import { defaultTimeRange } from "@/hooks/useDate";
import { saveTracking, moduleList } from "@/utils";

const keyword = ref("");

const orderKey = ref("publishTime");
const orderType = ref("desc");

const handleSerch = () => {
  params.value = {
    subKey: keyword.value,
    ...commonParams.value
  };
};

const startTime = ref(defaultTimeRange().startTime);
const endTime = ref(defaultTimeRange().endTime);
const commonParams = ref({
  startTime: startTime.value,
  endTime: endTime.value,
  orderKey: orderKey.value,
  orderType: orderType.value
});
const params = ref({
  subKey: "",
  ...commonParams.value
});

const setParams = () => {
  commonParams.value = {
    startTime: startTime.value,
    endTime: endTime.value
  };
  params.value = {
    subKey: keyword.value,
    ...commonParams.value
  };
};

onMounted(() => {
  saveTracking(moduleList.wsxb.azc.self);
});
</script>

<style lang="scss" scoped>
.zc-container {
  height: 100%;
  width: 100%;

  :deep(.app-hot-search) {
    width: 100%;
  }
}
</style>

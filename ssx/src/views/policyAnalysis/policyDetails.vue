<template>
  <app-container
    :use-collapse="false"
    use-back
    :use-channel="false"
    use-blockage-analysisMenu
    :title="['深度挖掘', '政策专题（一策式）']"
  >
    <template #right> </template>
    <div class="main">
      <app-tabs v-model="active">
        <app-tab-pane label="诉求分析" :name="0">
          <AppealAnalysis
            :params="params"
            :file-list="fileList"
            v-if="requestedMap['0']"
            type="policy"
            tabType="2"
          />
        </app-tab-pane>
        <app-tab-pane label="标签图谱" :name="1" class="zcfx-label">
          <!-- <app-label-map
            :params="params"
            :title="params.mainTitle"
            type="zcfx"
            ref="labelMapRef"
            class="zcfx-label-map"
            v-if="requestedMap['1']"
          /> -->
          <app-label-clustering-map
            :params="params"
            :title="params.mainTitle"
            type="zcfx"
            ref="labelMapRef"
            class="zcfx-label-map"
            v-if="requestedMap['1']"
            :height="mapHeight"
          />
        </app-tab-pane>
        <app-tab-pane label="政策文件" :name="2">
          <PolicyFile :params="params" v-if="requestedMap['2']" />
        </app-tab-pane>
      </app-tabs>
    </div>
  </app-container>
</template>

<script setup>
defineOptions({
  name: "PolicyDetails"
});
import { ref, watch, nextTick, onMounted } from "vue";
import { useRoute } from "vue-router";
import { aesDecrypt } from "@/utils/safety.js";
import AppealAnalysis from "./appealAnalysis.vue";
import PolicyFile from "./policyFile.vue";
import { useLongParams } from "@/hooks/useLongParams";
const route = useRoute();

const query = route.query;
const active = ref(0);
const queryUuid = query.queryUuid;
const local = useLongParams().get(queryUuid);
const { fileList, ...params } = JSON.parse(aesDecrypt(local));
const labelMapRef = ref();
const requestedMap = ref({
  0: false,
  1: false,
  2: false
});
const mapHeight = ref(600);
//当切换到对应的tab后才 初始化tab的内容
watch(
  () => active.value,
  (val) => {
    if (!requestedMap.value[val]) {
      requestedMap.value[val] = true;
    }
    if (val === 1) {
      nextTick(() => {
        setTimeout(() => {
          labelMapRef.value.handleResize();
        }, 50);
      });
    }
  },
  {
    immediate: true
  }
);

onMounted(() => {
  mapHeight.value = (window.innerHeight - 300) / (920 / 1100);
});
</script>

<style lang="scss" scoped>
.main {
  height: 100%;
}
.zcfx-label {
  overflow: auto;
  &-map {
    width: 920px;
    margin: 0 auto;
  }
}
</style>

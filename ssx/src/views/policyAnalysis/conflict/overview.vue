<template>
  <div class="conflict-panel">
    <app-loading v-if="loading" />
    <template v-else>
      <div class="overview-item">
        <img src="@/assets/images/conflict/o1.png" />
        <div class="overview-item-info">
          <div class="value">{{ data.policyConflictCount }}</div>
          <div class="title">税费争议点</div>
        </div>
      </div>
      <div class="overview-item">
        <img src="@/assets/images/conflict/o2.png" />
        <div class="overview-item-info">
          <div class="value">{{ data.relatedPolicyCount }}</div>
          <div class="title">关联政策</div>
        </div>
      </div>
      <div class="overview-item">
        <img src="@/assets/images/conflict/o3.png" />
        <div class="overview-item-info">
          <div class="value">{{ data.relatedDemandCount }}</div>
          <div class="title">关联诉求</div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, watch } from "vue";
import { countConflictTotalApi } from "@/api/zcfx";
const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  }
});

const data = ref({
  policyConflictCount: 0,
  relatedDemandCount: 0,
  relatedPolicyCount: 0
});
const loading = ref(false);

watch(
  () => props.params,
  () => {
    loading.value = true;
    countConflictTotalApi(props.params).then((res) => {
      loading.value = false;
      data.value = res.data;
    });
  },
  {
    immediate: true,
    deep: true
  }
);
</script>

<style lang="scss" scoped>
:deep(.app-loading) {
  height: 80px !important;
  min-height: 80px !important;
}
.conflict-panel {
  height: 110px;
  background-color: #fff;
  border-radius: 20px;
  display: flex;
  padding: 31px 40px;
  justify-content: center;
  .overview-item {
    flex: 1;
    display: flex;
    min-width: 130px;
    img {
      width: 48px;
      height: 48px;
      margin-right: 15px;
    }
    &-info {
      height: 48px;
      .value {
        line-height: 30px;
        font-size: 20px;
        font-weight: bold;
      }
      .title {
        line-height: 18px;
        font-size: 14px;
        color: #808792;
      }
    }
  }
}
</style>

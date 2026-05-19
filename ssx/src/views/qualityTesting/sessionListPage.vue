<template>
  <app-container
    :use-channel="false"
    use-blockage-analysisMenu
    use-back
    :title="['深度挖掘', '智能质检']"
  >
    <template #left></template>
    <div class="quality-testing">
      <div class="search-right">
        <app-time-popover
          class="search-right-item"
          v-model:startTime="startTime"
          v-model:endTime="endTime"
        />
        <app-area-format-popover
          class="search-right-item"
          v-model="area"
          @change="handleAreaChange"
        />
      </div>
      <SessionList
        class="ssession-list"
        :params="params"
        :optionsMap="optionsMap"
      />
    </div>
  </app-container>
</template>
<script setup>
import { computed, onMounted, ref } from "vue";
import { defaultTimeRange } from "@/hooks/useDate";
import SessionList from "./sessionList.vue";
import { znzjLabelTreeApi } from "@/api/znzj";
import { convertToNewArea } from "@/hooks/useArea";
import { area_default } from "@/utils/common";
import { useRoute } from "vue-router";
import { aesDecrypt } from "@/utils/safety";
defineOptions({
  name: "SessionListPage"
});
const route = useRoute();
const query = route.query;
const decodeQueryData = JSON.parse(aesDecrypt(query.queryParams));
const area = ref(
  decodeQueryData.areaLabels || convertToNewArea([area_default()])
);
const startTime = ref(
  decodeQueryData.startTime || defaultTimeRange().startTime
);
const endTime = ref(decodeQueryData.endTime || defaultTimeRange().endTime);
const areaId = ref(area_default().id);
const seatStaffNumber = ref(decodeQueryData.seatStaffNumber || "");
const negativeCaseType = ref(decodeQueryData.negativeCaseType || []);
const optionsMap = ref({
  demand_source_channel: {
    list: [],
    isMulti: false
  }, //诉求来源渠道
  business_item_first: {
    list: [],
    isMulti: false
  }, //业务事项
  tax_type_second: {
    list: [],
    isMulti: false
  }, //税费种
  negative_case_name: {
    list: [],
    isMulti: false
  }, //负面案例
  manual_review_status: {
    list: [],
    isMulti: false
  } //人工审核状态
});

const active = ref(-1);

const params = computed(() => {
  return {
    startTime: startTime.value,
    endTime: endTime.value,
    areaLabels: area.value,
    seatStaffNumber: seatStaffNumber.value,
    negativeCaseType: negativeCaseType.value
  };
});

const handleAreaChange = (_a, item) => {
  areaId.value = item.id;
};

const init = () => {
  znzjLabelTreeApi().then(({ data }) => {
    let map = {};
    data.forEach((item) => {
      const { code, isMulti } = item;
      const list = (item.children || []).map((cd) => {
        return {
          value: cd.value,
          label: cd.value
        };
      });
      map[code] = {
        isMulti: isMulti === 1,
        list
      };
    });
    optionsMap.value = map;
    active.value = 0;
  });
};

onMounted(() => {
  init();
});
</script>

<style lang="scss" scoped>
.quality-testing {
  width: 100%;
  height: 100%;
  position: relative;
}
.report-container {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 999;
  width: 100%;
  height: 100%;
}
.ssession-list {
  position: absolute;
  top: 40px;
  height: calc(100% - 40px);
}
.search-right {
  position: absolute;
  right: 0;
  top: 0;
  height: 40px;
  display: flex;
  align-items: center;
  z-index: 1;
  :deep(.search-right-item) {
    margin-right: 20px;
  }
}
</style>

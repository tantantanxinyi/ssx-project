<template>
  <app-dialog
    v-bind="$attrs"
    :use-padding="false"
    ref="dialogRef"
    append-to-body
    width="1000px"
    :close-on-click-modal="false"
    destroy-on-close
    @opened="handleOpened"
    @close="handleBack"
  >
    <div ref="warpper" class="warpper">
      <app-marked-report
        :type="type"
        :template="template"
        :save-btn="false"
        @back="handleBack"
      />
    </div>
  </app-dialog>
</template>

<script setup>
import { ref, toRefs } from "vue";
import { getParentArea } from "@/utils/common";
import { getBlockDetailPrompt } from "@/api/prompt";
import { dataPreviewGroupAreaApi } from "@/api/ddfx";
import { getSqlAndHb } from "@/api/sjtj";
const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  },
  type: {
    type: Number,
    default: 0
  },
  query: {
    type: Object,
    default: () => {}
  },
  currentArea: {
    type: Object,
    default: () => {}
  }
});

const emit = defineEmits(["update:modelValue"]);
const opened = ref(false);
const { params, type, query, currentArea } = toRefs(props);
const template = ref("");
const parentAreaLabel = getParentArea(currentArea.value);
const getDataOtherData = async () => {
  const ddCount = await getSqlAndHb({
    startTime: params.value.startTime,
    endTime: params.value.endTime,
    labes: params.value.area
  });
  //两个label不同代表当前选中的地域是子节点，子节点不需要筛选掉第一条
  let sliceLength = 1;
  if (parentAreaLabel !== currentArea.value.value) {
    sliceLength = 0;
  }
  const areaData = await dataPreviewGroupAreaApi({
    ...query.value,
    pageNum: 1,
    pageSize: 4
  });
  const result = areaData.data?.data || [];
  return {
    ddzsl: ddCount.data.countInt || 0,
    areaData: result.slice(sliceLength, 4)
  };
};
const handleOpened = async () => {
  const otherData = await getDataOtherData();
  template.value = await getBlockDetailPrompt({
    ...params.value,
    ...otherData
  });
};

const handleBack = () => {
  opened.value = false;
  emit("update:modelValue", false);
};
</script>

<style lang="scss" scoped>
.warpper {
  height: 70vh;
}
</style>

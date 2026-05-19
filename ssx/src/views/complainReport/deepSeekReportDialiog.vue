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
        v-if="!loading"
        :template="template"
        :save-btn="false"
        :type="type"
        @back="handleBack"
      />
      <app-loading v-else />
    </div>
  </app-dialog>
</template>

<script setup>
import { ref, toRefs } from "vue";
import { getPromptComplain } from "@/api/prompt";
import {
  reportGroupArea, //地域排名
  // queryTypical, //典型案例
  top10, //高频
  dataPreview,
  groupTaxBusiness
} from "@/api/tssj";
const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  },
  data: {
    type: Object,
    default: () => {}
  },
  type: {
    type: Number,
    default: 1
  }
});
const emit = defineEmits(["update:modelValue"]);
const { data, type } = toRefs(props);

const opened = ref(false);
const template = ref("");
const loading = ref(false);

const handleBack = () => {
  opened.value = false;
  emit("update:modelValue", false);
};

const getDataOtherData = async () => {
  loading.value = true;
  const areaData = await reportGroupArea(props.params);
  // const typicalData = await queryTypical(
  //   Object.assign(
  //     {},
  //     {
  //       pageSize: 5
  //     },
  //     props.params
  //   )
  // );
  const topData = await top10(props.params);
  const previewData = await dataPreview(props.params);
  const taxBusinessData = await groupTaxBusiness(props.params);
  data.value.areaData = areaData.data.sort((a, b) => {
    return b.countInt - a.countInt;
  });
  // data.value.typicalData = typicalData.data.map((item) => {
  //   return `${item.taxBusiness}-${item.taxBusinessClassificationReason}`;
  // });
  data.value.topData = topData.data.slice(0, 5);
  data.value.previewData = previewData.data;
  data.value.taxBusinessData = taxBusinessData.data;
  loading.value = false;
};

const handleOpened = async () => {
  await getDataOtherData();
  template.value = await getPromptComplain(data.value);
};
</script>

<style lang="scss" scoped>
.warpper {
  height: 70vh;
}
</style>

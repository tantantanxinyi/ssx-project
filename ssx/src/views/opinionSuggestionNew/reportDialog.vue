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
        v-if="opened"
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
import { getSuggestionPrompt } from "@/api/prompt";
import { areaTop5, suggestionsTop10 } from "@/api/yjjy";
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
    default: 0
  }
});

const emit = defineEmits(["update:modelValue"]);
const opened = ref(false);
const { params, data, type } = toRefs(props);
const template = ref("");
const getDataOtherData = async () => {
  const dataAreaTop5 = await areaTop5(params.value);
  const dataTop10 = await suggestionsTop10(params.value);
  return {
    areaTop5: dataAreaTop5.data || [],
    dataTop10: dataTop10.data || []
  };
};

const handleOpened = async () => {
  const otherData = await getDataOtherData();
  template.value = await getSuggestionPrompt({
    ...data.value,
    ...params.value,
    ...otherData
  });
  opened.value = true;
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

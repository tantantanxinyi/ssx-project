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
import { getEmergencyDetailPrompt } from "@/api/prompt";
const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  },
  type: {
    type: Number,
    default: 0
  },
  groupArea: {
    type: Array,
    default: () => []
  },
  groupAreaSolve: {
    type: Array,
    default: () => []
  }
});

const emit = defineEmits(["update:modelValue"]);
const opened = ref(false);
const { params, type, groupArea, groupAreaSolve } = toRefs(props);
const template = ref("");

const handleOpened = async () => {
  template.value = await getEmergencyDetailPrompt(
    params.value,
    groupArea.value,
    groupAreaSolve.value
  );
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

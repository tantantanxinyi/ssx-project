<template>
  <app-dialog v-bind="$attrs" ref="dialogRef">
    <div class="h-[60vh]">
      <app-marked-report
        v-if="$attrs.modelValue"
        :template="template"
        :type="type"
        :save-btn="false"
        @back="handleBack"
      />
    </div>
  </app-dialog>
</template>

<script setup>
const emit = defineEmits(["back"]);
const props = defineProps({
  template: {
    type: String,
    default: ""
  },
  type: {
    type: Number,
    default: 0
  }
});
const handleBack = () => {
  emit("back");
};
</script>

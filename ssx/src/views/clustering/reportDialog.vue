<template>
  <app-dialog
    v-bind="$attrs"
    border-radius="8px"
    height="80%"
    :use-padding="false"
    destroy-on-close
    @close="handleBack"
  >
    <div style="height: 60vh">
      <app-marked-report
        :type="5"
        :template="template"
        :saveBtn="false"
        @back="handleBack"
      />
    </div>
  </app-dialog>
</template>

<script setup>
const props = defineProps({
  template: {
    type: String,
    required: true
  }
});

const emit = defineEmits(["update:modelValue"]);
const handleBack = () => {
  emit("update:modelValue", false);
};
</script>

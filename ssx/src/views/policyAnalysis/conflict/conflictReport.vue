<template>
  <div class="conflict-report" ref="warpper">
    <app-marked-report
      :template="template"
      :html="html"
      :type="data.type"
      @save="handleSave"
      v-bind="$attrs"
    />
  </div>
</template>

<script setup>
import { onMounted, ref } from "vue";
import { getPromptConlict } from "@/api/prompt";
const props = defineProps({
  data: {
    type: Object,
    default: () => {}
  },
  html: {
    type: String,
    default: ""
  }
});

const emit = defineEmits(["save"]);
const template = ref("");

const fetch = async () => {
  if (props.html) {
    return;
  }
  const { name, conflictType, inferProcess, relatedDemand } = props.data;
  const relatedDemandText = relatedDemand
    .map((item) => {
      return item.taxpayerDemandSummary;
    })
    .join("；");
  template.value = await getPromptConlict(
    name,
    conflictType,
    inferProcess,
    relatedDemandText
  );
};

const handleSave = (title, data) => {
  emit("save", data, title);
};

onMounted(() => {
  fetch();
});
</script>

<style lang="scss">
.conflict-report {
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
  z-index: 999;
}
</style>

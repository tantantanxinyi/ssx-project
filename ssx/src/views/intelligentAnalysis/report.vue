<template>
  <div class="intel-report" ref="warpperRef">
    <app-marked-report
      :html="html"
      :type="type"
      :template="template"
      :save-btn="saveBtn"
      :edit-btn="editBtn"
      @save="handleSave"
      @back="handleBack"
    />
  </div>
</template>

<script setup>
import { ref, watch } from "vue";
import { getPromptIntelligentAnalysisNew } from "@/api/prompt";

const emit = defineEmits(["save", "back"]);
const props = defineProps({
  loading: {
    type: Boolean,
    default: false
  },
  params: {
    type: Object,
    default: () => {}
  },
  html: {
    type: String,
    default: ""
  },
  saveBtn: {
    type: Boolean,
    default: true
  },
  editBtn: {
    type: Boolean,
    default: true
  },
  type: {
    type: Number,
    default: 1,
    validator: (val) => {
      return [0, 1].includes(val);
    }
  }
});

const warpperRef = ref();
const template = ref("");

const getPrompt = async () => {
  if (props.html) {
    return;
  }
  template.value = await getPromptIntelligentAnalysisNew(props.params);
};

const handleSave = (title, data) => {
  emit("save", title, data);
};

const handleBack = () => {
  emit("back");
};

watch(
  () => props.params,
  () => {
    getPrompt();
  },
  {
    deep: true,
    immediate: true
  }
);
</script>

<style lang="scss" scoped>
.intel-report {
  height: 100%;
  overflow: hidden;
}
</style>

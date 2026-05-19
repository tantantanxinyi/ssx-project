<template>
  <div class="hot-report">
    <app-marked-report
      :template="template"
      :type="1"
      :save-btn="false"
      @back="handleBack"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { getEntryQueryPrompt } from "@/api/prompt";

const emit = defineEmits(["back"]);
const props = defineProps({
  loading: {
    type: Boolean,
    default: false
  },
  data: {
    type: Object,
    default: () => {}
  },
  params: {
    type: Object,
    default: () => {}
  },
  otherLabelsIncludeParentNameList: {
    type: Array,
    default: () => []
  }
});

const template = ref("");

const getPrompt = async () => {
  template.value = await getEntryQueryPrompt(
    props.data,
    props.params,
    props.otherLabelsIncludeParentNameList
  );
};

const handleBack = () => {
  emit("back");
};

onMounted(() => {
  getPrompt();
});
</script>

<style lang="scss" scoped>
.hot-report {
  height: 100%;
  overflow: hidden;
}
</style>

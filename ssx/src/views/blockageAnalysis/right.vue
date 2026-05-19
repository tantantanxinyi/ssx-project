<template>
  <app-right-panel ai-background>
    <div class="intel-right">
      <app-tabs v-model="active" v-show="params === 1">
        <app-tab-pane label="分析小结" :name="0">
          <div class="overflow-auto h-full" ref="contentRef">
            <app-marked
              :scroll-root="contentRef"
              :content="dsData.content.join('')"
              :loading="dsData.loading"
              :error="dsData.error"
              :error-message="dsData.errorMessage"
            />
          </div>
        </app-tab-pane>
        <app-tab-pane label="AI助手" :name="1">
          <app-ai />
        </app-tab-pane>
      </app-tabs>
      <app-ai v-show="params === 0" />
    </div>
  </app-right-panel>
</template>

<script setup>
import { watch, ref, toRefs } from "vue";
import { useAi } from "@/hooks/useAi";

const props = defineProps({
  params: {
    type: Number,
    required: true
  },
  data: {
    type: Object,
    default: () => {}
  },
  getPrompt: {
    type: Function,
    required: true
  }
});

const { params, data, getPrompt } = toRefs(props);
const active = ref(0);
const contentRef = ref();
const dsData = ref({
  content: [],
  loading: true,
  error: false,
  errorMessage: ""
});

watch(
  () => data.value,
  async () => {
    if (data.value) {
      const template = await getPrompt.value(data.value);
      dsData.value = useAi(template);
    }
  },
  { deep: true }
);
</script>

<style lang="scss" scoped>
.intel-right {
  height: 100%;
  width: 350px;
}
</style>

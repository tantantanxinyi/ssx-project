<template>
  <app-panel :title="`${title}诉求量分布`" :loading="loading">
    <div class="map-core">
      <TypeSelect v-model="active" class="btns" />
      <app-echarts-map :showKey="showKey" v-bind="$attrs" ref="mapRef" />
    </div>
  </app-panel>
</template>

<script setup>
import { computed, ref } from "vue";
import TypeSelect from "./typeSelect.vue";
const props = defineProps({
  showKeys: {
    type: Array,
    default: () => []
  },
  title: {
    type: String,
    default: ""
  },
  loading: {
    type: Boolean,
    default: false
  }
});
const mapRef = ref();
const active = ref(0);
const showKey = computed(() => {
  return props.showKeys[active.value];
});

//resize 会导致 map 重绘  奇怪的问题很多 不用了
// const handleResize = () => {
//   mapRef.value.resize();
// };
</script>

<style lang="scss">
.map-core {
  height: 550px;
  position: relative;
  .btns {
    width: 100%;
    position: absolute;
    right: 10px;
    top: 10px;
    display: flex;
    justify-content: flex-end;
    z-index: 1;
  }
}
</style>

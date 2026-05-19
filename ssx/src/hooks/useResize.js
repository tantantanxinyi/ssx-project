import { onMounted, onBeforeUnmount, ref, nextTick, watch } from "vue";
const originWidth = ref(0);
const shouldResize = ref(false);
let resizeObserver = null;
const addObserver = ($panel, diff) => {
  originWidth.value = $panel.value.offsetWidth;
  resizeObserver = new ResizeObserver((entries) => {
    for (let entry of entries) {
      const width = entry.contentRect.width;
      if (Math.abs(width - originWidth.value) > diff) {
        nextTick(() => {
          originWidth.value = width;
          shouldResize.value = true;
        });
      } else {
        shouldResize.value = false;
      }
    }
  });
  resizeObserver.observe($panel.value);
};

export const useResize = ($panel, fn, diff = 5) => {
  onMounted(() => {
    if (!$panel.value) {
      return;
    }
    addObserver($panel, diff);
  });
  onBeforeUnmount(() => {
    if (!$panel.value) {
      return;
    }
    resizeObserver.disconnect();
  });
  watch(
    () => shouldResize.value,
    (val) => {
      if (!$panel.value) {
        return;
      }
      val && fn();
    }
  );
};

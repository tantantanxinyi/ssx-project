import { watch, inject, computed } from "vue";
export const useChannelChange = (fn) => {
  const channelChange = inject("channelChange");
  if (!channelChange) {
    return;
  }
  const channel = computed(() => {
    return channelChange.channel;
  });

  watch(
    () => channel.value,
    () => {
      if (typeof fn === "function") {
        fn();
      }
    }
  );
};

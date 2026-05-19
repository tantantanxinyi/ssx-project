<template>
  <div class="video-container">
    <video
      ref="videoPlayer"
      controls
      @play="handlePlay"
      @pause="handlePause"
      @ended="resetVideo"
      class="video-player"
      :style="style"
    >
      <source :src="src" :type="videoType" />
      您的浏览器不支持视频播放。
    </video>

    <div class="metadata">
      <div class="metadata__title text-ellipsis" :title="title">
        {{ title }}
      </div>
      <div class="metadata__date text-ellipsis" :title="date">
        {{ date }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onUnmounted, computed } from "vue";
const emit = defineEmits(["play", "pause"]);
const props = defineProps({
  title: {
    type: String,
    default: ""
  },
  date: {
    type: String,
    default: ""
  },
  src: {
    type: String,
    required: true,
    validator: (value) => {
      const formats = [".mp4", ".webm", ".ogg", ".mov", ".avi", ".mkv"];
      return formats.some((format) => value.toLowerCase().endsWith(format));
    }
  },
  width: {
    type: String,
    default: "100%"
  },
  height: {
    type: String,
    default: "auto"
  }
});

const videoTypes = {
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".ogg": "video/ogg",
  ".mov": "video/quicktime",
  ".avi": "video/x-msvideo",
  ".mkv": "video/x-matroska"
};
const videoPlayer = ref(null);

const play = () => {
  if (videoPlayer.value) {
    videoPlayer.value.play();
  }
};

const pause = () => {
  if (videoPlayer.value) {
    videoPlayer.value.pause();
  }
};

const resetVideo = () => {
  if (videoPlayer.value) {
    videoPlayer.value.currentTime = 0;
    emit("pause");
  }
};

const handlePlay = () => {
  emit("play");
};

const handlePause = () => {
  emit("pause");
};

const videoType = computed(() => {
  const extension = props.src.toLowerCase().match(/\.\w+$/)?.[0] || "";
  return videoTypes[extension] || "video/mp4";
});

const style = computed(() => ({
  width: props.width,
  height: props.height
}));

onUnmounted(() => {
  if (videoPlayer.value) {
    videoPlayer.value.pause();
    videoPlayer.value = null;
  }
});

defineExpose({
  play,
  pause
});
</script>

<style lang="scss" scoped>
.video-container {
  display: flex;
  flex-direction: column;
  .video-player {
    object-fit: cover;
    border-radius: 8px;
  }
}

.metadata {
  margin: 8px;
  &__title {
    color: #1b2337;
  }
  &__date {
    color: #999;
  }
}

.text-ellipsis {
  font-size: 14px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>

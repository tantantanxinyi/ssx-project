<template>
  <app-panel :loading="loading">
    <div class="title mb-4">政策相关视频</div>
    <div
      class="video-container"
      ref="containerRef"
      style="margin: 0 30px"
      v-if="videos.length"
    >
      <div class="arrow arrow-left" @click="scrollLeft" v-if="showArrows">
        <el-button
          class="arrow-button"
          :icon="ArrowLeft"
          circle
          :disabled="scrollPosition === 0"
        />
      </div>

      <div class="video-list" ref="videoListRef" @scroll="handleScroll">
        <div v-for="(item, index) of videos" :key="index" class="video-item">
          <app-video
            :ref="(el) => setVideoRef(el, index)"
            :title="item.title"
            :src="item.content"
            width="100%"
            height="170px"
            @play="handleVideoPlay(index)"
          ></app-video>
        </div>
      </div>
      <div class="arrow arrow-right" @click="scrollRight" v-if="showArrows">
        <el-button
          class="arrow-button"
          :icon="ArrowRight"
          circle
          :disabled="isAtEnd"
        />
      </div>
    </div>
    <app-empty v-else>暂无数据</app-empty>
  </app-panel>
</template>

<script setup>
import { ref, watch, onMounted, nextTick, onUnmounted, computed } from "vue";
import { getPolicyKnowledgeApi } from "@/api/wsxb";
import { ArrowLeft, ArrowRight } from "@element-plus/icons-vue";
const emit = defineEmits(["requested"]);
const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  }
});

const loading = ref(false);
const videos = ref([]);
const videoListRef = ref(null);
const containerRef = ref(null);
const scrollPosition = ref(0);
const isAtEnd = ref(false);
const containerWidth = ref(0);
const listWidth = ref(0);
const videoRefs = ref([]);

const showArrows = computed(() => {
  return listWidth.value > containerWidth.value;
});

const setVideoRef = (el, index) => {
  if (el) {
    videoRefs.value[index] = el;
  }
};

const handleVideoPlay = (currentIndex) => {
  videoRefs.value.forEach((videoRef, index) => {
    if (videoRef && index !== currentIndex) {
      videoRef.pause();
    }
  });
};

const getPolicyKnowledge = () => {
  loading.value = true;
  const regex = /src\s*=\s*["']([^"']+)["']/i;
  getPolicyKnowledgeApi({ text: props.params.title }).then((res) => {
    const data = res.data.filter((item) => item.knowledgeType === "1");
    if (data && data.length) {
      videos.value = data.map((item) => {
        return {
          ...item,
          content: item.content.match(regex)[1]
        };
      });
    }
    emit("requested");
    loading.value = false;
    nextTick(() => {
      updateContainerWidth();
      updateListWidth();
      checkScrollEnd();
    });
  });
};

const updateContainerWidth = () => {
  if (containerRef.value) {
    containerWidth.value = containerRef.value.clientWidth;
  }
};

const updateListWidth = () => {
  if (videoListRef.value) {
    const videoItems = videoListRef.value.querySelectorAll(".video-item");
    let totalWidth = 0;
    videoItems.forEach((item) => {
      totalWidth += item.offsetWidth + 8;
    });
    if (videoItems.length > 0) {
      totalWidth -= 8;
    }
    listWidth.value = totalWidth;
  }
};

const scrollLeft = () => {
  if (!videoListRef.value || scrollPosition.value === 0) return;
  const newPosition = Math.max(0, scrollPosition.value - containerWidth.value);
  videoListRef.value.scrollTo({
    left: newPosition,
    behavior: "smooth"
  });
  scrollPosition.value = newPosition;
};

const scrollRight = () => {
  if (!videoListRef.value || isAtEnd.value) return;
  const newPosition = scrollPosition.value + containerWidth.value;
  const maxScroll =
    videoListRef.value.scrollWidth - videoListRef.value.clientWidth;
  videoListRef.value.scrollTo({
    left: Math.min(newPosition, maxScroll),
    behavior: "smooth"
  });
  scrollPosition.value = Math.min(newPosition, maxScroll);
};

const handleScroll = () => {
  if (!videoListRef.value) return;
  scrollPosition.value = videoListRef.value.scrollLeft;
  checkScrollEnd();
};

const checkScrollEnd = () => {
  if (!videoListRef.value) return;

  const { scrollLeft, scrollWidth, clientWidth } = videoListRef.value;
  isAtEnd.value = Math.abs(scrollWidth - clientWidth - scrollLeft) < 10;
};

watch(
  () => props.params,
  () => {
    getPolicyKnowledge();
  },
  { immediate: true, deep: true }
);

onMounted(() => {
  nextTick(() => {
    updateContainerWidth();
    updateListWidth();
    checkScrollEnd();
    window.addEventListener("resize", () => {
      updateContainerWidth();
      updateListWidth();
      checkScrollEnd();
    });
  });
});

onUnmounted(() => {
  window.removeEventListener("resize", updateContainerWidth);
});
</script>

<style lang="scss" scoped>
.title {
  padding: 10px 30px 0 20px;
  font-weight: 700;
  font-size: 18px;
}

.video-container {
  position: relative;
}

.video-list {
  display: flex;
  overflow-x: auto;
  scroll-behavior: smooth;
  &::-webkit-scrollbar {
    display: none;
  }
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.video-item {
  flex: 0 0 auto;
  width: 300px;
  margin-right: 8px;
  &:last-child {
    margin-right: 0;
  }
}

.arrow {
  position: absolute;
  z-index: 10;
  top: 72px;
}
.arrow-button {
  width: 20px;
  height: 20px;
  color: #3374eb;
}

.arrow-left {
  left: -10px;
}

.arrow-right {
  right: -10px;
}
:deep(.el-button.is-disabled) {
  background-color: #f5f7fa;
  color: #c0c4cc;
}
:deep(.app-empty) {
  min-height: 150px !important;
}
</style>

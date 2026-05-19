<template>
  <app-panel
    @mouseenter="handleEnter"
    @mouseleave="handleOut"
    :loading="loading"
    title="热点问题"
    v-if="data.length"
  >
    <div class="hot-question">
      <app-empty v-if="!data.length" :text="getTitle"></app-empty>
      <div class="hot-question-content" v-else>
        <div class="left">
          <div
            class="item"
            v-for="(item, index) in data"
            :key="index"
            :class="{ active: active === index }"
            @mouseenter="handleMouseEnter(index)"
          >
            <span>{{ index + 1 }}</span
            >{{ item.title }}
          </div>
        </div>
        <div class="right">
          <div class="right-title">原因分析</div>
          <div class="right-content">
            <p style="white-space: pre-wrap">
              {{ data[active]?.content || "" }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </app-panel>
</template>

<script setup>
import { ref, onBeforeUnmount, watch, computed } from "vue";
const props = defineProps({
  data: {
    type: Array,
    default: () => []
  },
  loading: {
    type: Boolean,
    default: false
  },
  type: {
    type: String,
    default: "file"
  }
});

let timer = null;
const active = ref(0);
const isEnter = ref(false);

const getTitle = computed(() => {
  let title = "";
  if (props.type === "file") {
    title = "文件";
  } else if (props.type === "policy") {
    title = "举措";
  }
  return `当前${title}未查询到热点问题`;
});

const handleEnter = () => {
  isEnter.value = true;
};

const handleOut = () => {
  isEnter.value = false;
};

const handleMouseEnter = (index) => {
  active.value = index;
};

const play = () => {
  clearInterval(timer);
  if (!isEnter.value) {
    timer = setInterval(() => {
      active.value = (active.value + 1) % props.data.length;
    }, 5000);
  }
};

onBeforeUnmount(() => {
  clearInterval(timer);
});

watch(
  () => isEnter.value,
  () => {
    play();
  },
  {
    immediate: true
  }
);
</script>

<style lang="scss" scoped>
.hot-question {
  padding: 32px;
  height: 364px;
  &-title {
    font-size: 18px;
    font-weight: bold;
    line-height: 24px;
    margin-bottom: 16px;
  }
  &-content {
    display: flex;
    .left {
      flex: 1;
      overflow: auto;
      .item {
        height: 44px;
        line-height: 20px;
        padding: 12px 20px;
        background: linear-gradient(270deg, #fafafa, #f3f3f3);
        margin-bottom: 20px;
        border-radius: 6px;
        font-size: 14px;
        cursor: pointer;
        // &:hover {
        //   font-size: 16px;
        // }
        &.active {
          background: linear-gradient(270deg, #f2f7ff, #e1edff);
        }
        span {
          margin-right: 18px;
        }
        &:last-child {
          margin-bottom: 0;
        }
      }
    }
    .right {
      margin-left: 30px;
      flex: 1;
      background: linear-gradient(270deg, #f2f7ff, #e1edff);
      padding: 20px 25px;
      font-size: 15px;
      border-radius: 6px;
      &-title {
        margin-bottom: 8px;
        font-weight: bold;
      }
      &-content {
        line-height: 30px;
        height: calc(100% - 28px);
        overflow: auto;
      }
    }
  }
}
</style>

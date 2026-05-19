<template>
  <app-panel v-if="timeList.length > 1" title="时间线" :useBg="false">
    <div class="time-line">
      <div class="time-line-left">
        <i
          v-if="!isPlaying"
          class="icon iconfont icon-xingzhuangjiehe2 play-btn"
          @click="handlePlay"
        ></i>
        <i
          v-else
          class="icon iconfont icon-bianzu play-btn"
          @click="handlePause"
        ></i>
      </div>
      <div class="time-line-right">
        <!-- <el-steps :active="currentIndex" align-center>
          <el-step
            v-for="(item, index) in timeList"
            :key="item"
            :description="getDesc(item, index)"
          />
        </el-steps> -->
        <app-steps :data="timeList" :active="currentIndex">
          <template v-slot="{ item }"> {{ item.data }}</template>
        </app-steps>
      </div>
    </div>
  </app-panel>
</template>

<script setup>
import { ref, watch } from "vue";
const props = defineProps({
  timeList: {
    type: Array,
    default: () => []
  },
  interval: {
    type: Number,
    default: 2000
  },
  maxDescNum: {
    type: Number,
    default: 10
  },
  active: {
    type: Number,
    default: 0
  }
});
const emit = defineEmits(["change", "playing", "pause"]);
const isPlaying = ref(false);
const currentIndex = ref(props.active);
const handle = ref(null);

// const getDesc = (item, index) => {
//   if (props.timeList.length > props.maxDescNum) {
//     if (index % 2 == 0) {
//       return item;
//     } else {
//       return "";
//     }
//   }
//   return item;
// };

const clear = () => {
  if (handle.value) {
    clearTimeout(handle.value);
    handle.value = null;
  }
};

const handlePlay = () => {
  clear();
  isPlaying.value = true;
  emit("playing");

  // 如果已经是最后一页，则重置为 -1（即将从第一页开始）
  if (currentIndex.value >= props.timeList.length - 1) {
    currentIndex.value = -1;
  }

  const step = () => {
    if (currentIndex.value + 1 < props.timeList.length) {
      currentIndex.value++;
      emit("change", currentIndex.value);
      handle.value = setTimeout(step, props.interval);
    } else {
      isPlaying.value = false;
      emit("pause");
      clear();
    }
  };

  step();
};

const handlePause = () => {
  clear();
  isPlaying.value = false;
  emit("pause");
};

watch(
  () => props.active,
  (newVal) => {
    currentIndex.value = newVal;
  }
);

watch(
  () => props.timeList,
  () => {
    currentIndex.value = -1;
  }
);
</script>

<style lang="scss" scoped>
.play-btn {
  color: #3374eb;
  font-size: 26px;
  margin-left: 12px;
  cursor: pointer;
}
.qs-warpper {
  height: 240px;
}
.time-line {
  display: flex;
  margin-bottom: 20px;
  &-left {
    flex: 0 0 50px;
  }
  &-right {
    flex: 1;
    overflow: hidden;
    ::v-deep(.el-steps) {
      flex-wrap: wrap;
    }
  }
}
:deep(.el-step__icon) {
  background: #cbd2dd;
  transform: scale(0.417);
  transform-origin: 50% 50%;
}
:deep(.el-step__head.is-finish) {
  .el-step__icon {
    background: #3374eb;
  }
}
:deep(.el-step__icon.is-text) {
  border: none;
}
:deep(.el-step__icon-inner) {
  color: transparent;
}
:deep(.el-step__description) {
  color: #808792;
  font-size: 14px;
  padding-top: 8px;
  padding-left: 0 !important;
  padding-right: 0 !important;
}
:deep(.el-step__line-inner) {
  transition: all 0s ease 0s;
}
</style>

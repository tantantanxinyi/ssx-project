<template>
  <div class="app-audio">
    <div class="app-audio-left">
      <div class="app-audio-empty" v-if="!src">暂无音频文件</div>
      <div
        class="app-audio-core"
        ref="coreRef"
        :class="{ 'is-ready': isReady }"
        @click="handleCoreClick"
      >
        <div class="canvas-warpper" ref="warpperRef">
          <!-- <canvas ref="canvasRef"></canvas> -->
          <div class="app-audio-bg"></div>
          <div class="app-audio-fg" ref="fgRef"></div>
          <audio
            ref="audioRef"
            :src="src"
            @timeupdate="handleTimeupdate"
            @ended="handleEnded"
          ></audio>
          <div class="timeline" :style="style">
            <div
              v-for="(item, index) in timelineList"
              :key="index"
              class="timeline-item"
              :style="{ width: item.width + 'px' }"
            >
              <span :class="{ show: item.show }">
                {{ formatTime(item.value) }}
              </span>
            </div>
          </div>
          <div class="timeline-fg"></div>
          <div class="process-y-line" ref="yRef"></div>
        </div>
      </div>
      <div class="app-audio-process" @click="handleTrackClick">
        <div class="app-audio-process-track" ref="trackRef">
          <div class="app-audio-process-bar" ref="barRef"></div>
        </div>
      </div>
    </div>
    <div class="app-audio-right">
      <div class="app-audio-process-button">
        <div class="app-audio-process-button-top">
          <div class="app-audio-process-button-item">
            <label>速度</label>
            <el-select
              v-model="speed"
              @change="handleSpeedChange"
              :disabled="!src"
            >
              <el-option
                v-for="(sp, index) in speedList"
                :key="index"
                :index="index"
                :value="sp.value"
                :label="sp.label"
              />
            </el-select>
          </div>
          <div class="app-audio-process-button-item">
            <label>音量</label>
            <el-select
              v-model="volume"
              @change="handleVolumeChange"
              :disabled="!src"
            >
              <el-option
                v-for="(vo, index) in volumeList"
                :key="index"
                :value="vo.value"
                :label="vo.label"
              />
            </el-select>
          </div>
        </div>

        <div class="app-audio-process-button-bottom">
          <a href="javascript:;" @click="handlePlay">
            <img src="@/assets/images/rgzj/play.png" v-if="!isPlaying" />
            <img src="@/assets/images/rgzj/pause.png" v-else />
          </a>
          <div>{{ formatTime(currentTime) }} / {{ formatTime(duration) }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
const props = defineProps({
  src: {
    type: String,
    required: true
  }
});

const coreRef = ref();
//const canvasRef = ref();
const audioRef = ref();
const duration = ref(0);
const warpperRef = ref();
const barRef = ref();
const yRef = ref();
const trackRef = ref();
const fgRef = ref();

const width = ref(0);
const timelineList = ref([]);
const isReady = ref(false);
const currentTime = ref(0);
const isPlaying = ref(false);

const speed = ref(1);
const volume = ref(0.5);
const speedList = [
  {
    label: "0.5X",
    value: 0.5
  },
  {
    label: "0.75X",
    value: 0.75
  },
  {
    label: "1X",
    value: 1
  },
  {
    label: "1.5X",
    value: 1.5
  },
  {
    label: "2X",
    value: 2
  }
];
const volumeList = [
  {
    label: "10",
    value: 0.1
  },
  {
    label: "20",
    value: 0.2
  },
  {
    label: "30",
    value: 0.3
  },
  {
    label: "40",
    value: 0.4
  },
  {
    label: "50",
    value: 0.5
  },
  {
    label: "60",
    value: 0.6
  },
  {
    label: "70",
    value: 0.7
  },
  {
    label: "80",
    value: 0.8
  },
  {
    label: "90",
    value: 0.9
  },
  {
    label: "100",
    value: 1
  }
];

const style = computed(() => {
  return {
    width: width.value + "px"
  };
});

const init = () => {
  if (!props.src) {
    return;
  }
  const allWidth = warpperRef.value.offsetWidth;
  audioRef.value.addEventListener(
    "loadedmetadata",
    () => {
      duration.value = audioRef.value.duration;
      //每段10秒
      const everyPiece = 10;
      //10秒分为一段
      const piece = Math.ceil(duration.value / everyPiece);
      //每一秒占的宽度
      const secondWidth = allWidth / duration.value;
      //每段的宽度 至少100px
      const pieceWidth = secondWidth * everyPiece;
      for (let t = 0; t <= piece; t++) {
        if (t === 0) {
          timelineList.value.push({
            value: t * 10,
            width: 0,
            //第一段一定显示
            show: true
          });
        } else if (t * 10 < duration.value) {
          let show = true;
          //如果宽度小于50px 则每隔一段显示一次
          if (pieceWidth < 50) {
            if (t % 2 === 0) {
              //如果切割的份数为奇数，那么倒数第二个 就不显示了，否则 因为最后一个必然显示，倒数第一和第二个就太挤了
              if (piece % 2 !== 0 && t === piece - 1) {
                show = false;
              } else {
                show = true;
              }
            } else {
              show = false;
            }
          }
          timelineList.value.push({
            value: t * 10,
            width: pieceWidth,
            show: show
          });
        } else {
          timelineList.value.push({
            value: Math.ceil(duration.value),
            width: (Math.ceil(duration.value) - (piece - 1) * 10) * secondWidth,
            //最后一段 一定显示
            show: true
          });
        }
      }
      width.value = allWidth;
      isReady.value = true;
      //fetchData();
    },
    false
  );
};

const handlePlay = () => {
  if (!props.src) {
    return;
  }
  if (!isPlaying.value) {
    //初始化声音
    handleVolumeChange();
    audioRef.value.play();
  } else {
    audioRef.value.pause();
  }
  isPlaying.value = !isPlaying.value;
};

const handleTimeupdate = (e) => {
  currentTime.value = e.target.currentTime;
  barRef.value.style.width =
    yRef.value.style.left =
    fgRef.value.style.width =
      ((currentTime.value * 100) / duration.value) * 1 + "%";
};

const handleEnded = () => {
  isPlaying.value = false;
};

const handleSpeedChange = () => {
  audioRef.value.playbackRate = speed.value;
};

const handleVolumeChange = () => {
  audioRef.value.volume = volume.value;
};

const handleCoreClick = (e) => {
  //左边有20的padding
  let offsetX = e.offsetX - 20;
  if (offsetX > width.value) {
    offsetX = width.value;
  }
  const time = duration.value * Math.min(offsetX / width.value, 1);
  //修改了 currentTime  会自动 通过  handleTimeupdate 方法 修改 barRef 的宽度
  audioRef.value.currentTime = time;
  //当时间到最后时，会多播放2秒 很奇怪
  if (time === duration.value && isPlaying.value) {
    setTimeout(() => {
      audioRef.value.pause();
      audioRef.value.currentTime = 0;
      isPlaying.value = false;
    }, 100);
  }
};

const handleTrackClick = (e) => {
  const { offsetX } = e;
  const width = trackRef.value.offsetWidth;
  const time = duration.value * (offsetX / width);
  //修改了 currentTime  会自动 通过  handleTimeupdate 方法 修改 barRef 的宽度
  audioRef.value.currentTime = time;
};

const formatTime = (second) => {
  second = Math.ceil(second);
  let m = Math.floor(second / 60);
  let s = second - m * 60;
  m = m < 10 ? "0" + m : m;
  s = s < 10 ? "0" + s : s;
  return `${m}:${s}`;
};

// //绘制波形图
// const drawWave = (audioBuffer) => {
//   const canvas = canvasRef.value;
//   const ctx = canvas.getContext("2d");
//   // 设置Canvas尺寸
//   canvas.width = width.value;
//   canvas.height = 60;
//   ctx.clearRect(0, 0, canvas.width, canvas.height);
//   // 获取左声道数据
//   const channelData = audioBuffer.getChannelData(0);
//   const totalSamples = channelData.length;

//   // 每块样本数（根据Canvas宽度分块）
//   const samplesPerBlock = Math.floor(totalSamples / canvas.width);
//   let globalMax = 0;
//   const peaks = [];

//   // 计算每块峰值及全局最大值
//   for (let i = 0; i < canvas.width; i++) {
//     const start = i * samplesPerBlock;
//     const end = Math.min(start + samplesPerBlock, totalSamples);
//     let max = 0;
//     for (let j = start; j < end; j++) {
//       const value = Math.abs(channelData[j]);
//       if (value > max) max = value;
//     }
//     peaks.push(max);
//     if (max > globalMax) globalMax = max;
//   }
//   ctx.fillStyle = "#000"; // 纯黑色
//   ctx.fillRect(0, 0, canvas.width, canvas.height); // 覆盖整个画布
//   // 归一化并绘制波形
//   ctx.fillStyle = "#004CFF"; // 波形颜色
//   peaks.forEach((peak, index) => {
//     const height = (peak / globalMax) * canvas.height * 0.9;
//     const y = (canvas.height - height) / 2;
//     ctx.fillRect(index, y, 1, height);
//   });
// };

// const fetchData = async () => {
//   try {
//     const audioContext = new (window.AudioContext ||
//       window.webkitAudioContext)();
//     // 加载音频文件
//     const response = await fetch(props.src);
//     const arrayBuffer = await response.arrayBuffer();
//     const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
//     drawWave(audioBuffer);
//     //isReady.value = true;
//   } catch (error) {
//     console.error("Error loading audio file:", error);
//   }
// };

onMounted(() => {
  init();
});
</script>

<style lang="scss" scoped>
.app-audio {
  width: 100%;
  height: 150px;
  display: flex;
  &-left {
    flex: 1;
    position: relative;
  }
  &-right {
    width: 170px;
    padding: 0 20px;
  }
  &-bg {
    width: 100%;
    height: 60px;
    position: absolute;
    top: 0;
    left: 0;
    z-index: 1;
    background: #f1f1f1 url("@/assets/images/rgzj/bg2.png") left center repeat-x;
  }
  &-fg {
    width: 0;
    height: 60px;
    background-color: #f00;
    position: absolute;
    top: 0;
    left: 0;
    z-index: 2;
    background: #3374eb url("@/assets/images/rgzj/bg1.png") left center repeat-x;
  }
  &-core {
    width: 100%;
    height: 110px;
    overflow: hidden;
    position: relative;
    background-color: #fff;
    padding: 20px 20px 0;
    border-radius: 10px;
    .canvas-warpper {
      width: 100%;
      height: 90px;
      position: relative;
      // canvas {
      //   display: block;
      // }
      audio {
        display: none;
      }

      // .process-x-line {
      //   display: block;
      //   position: absolute;
      //   height: 1px;
      //   width: calc(100% + 40px);
      //   background-color: #f00;
      //   top: 40px;
      //   left: -20px;
      //   z-index: 999;
      // }

      .process-y-line {
        width: 1px;
        height: calc(100% + 20px);
        background-color: #3374eb;
        position: absolute;
        top: -20px;
        left: 0;
        z-index: 2;
        cursor: pointer;
      }

      //添加一个空白层，防止点击事件 穿透到span上，导致定位不准
      .timeline-fg {
        width: calc(100% + 40px);
        height: 100%;
        position: absolute;
        top: 0;
        left: -20px;
        background-color: transparent;
        z-index: 10;
      }
      .timeline {
        position: absolute;
        z-index: 1;
        display: flex;
        color: #3374eb;
        left: 0;
        bottom: 0;

        &-item {
          width: 100px;
          text-align: right;
          font-size: 12px;
          line-height: 30px;
          position: relative;
          user-select: none;
          span {
            display: inline-block;
            transform: translateX(15px);
            display: none;
            &.show {
              display: inline-block;
            }
          }
          &:first-child {
            width: 1px;
            span {
              transform: translateX(-15px);
            }
          }

          &:last-child {
            span {
              position: absolute;
              right: 0;
              top: 0;
            }
          }

          &:before {
            position: absolute;
            display: block;
            content: "";
            width: 1px;
            height: 4px;
            background-color: #3374eb;
            top: 0;
            right: -1px;
          }
        }
      }
    }
  }

  .app-audio-process {
    width: calc(100% - 40px);
    height: 40px;
    display: flex;
    margin: 0 20px;
    &-track {
      flex: 1;
      background-color: #cbd2dd;
      height: 6px;
      width: 100%;
      border-radius: 6px;
      margin-top: 15px;
      overflow: hidden;
    }
    &-bar {
      width: 0;
      height: 6px;
      background-color: #3374eb;
    }
    &-button {
      width: 100px;
    }
  }

  .app-audio-process-button {
    width: 100%;
    display: flex;
    flex-direction: column;
    &-top {
      flex: 1;
      padding-top: 10px;
    }
    &-item {
      display: flex;
      height: 50px;
      align-items: center;
      label {
        width: 40px;
      }
      :deep(.el-select) {
        flex: 1;
      }
    }
    &-bottom {
      height: 40px;
      display: flex;
      align-items: center;
      i {
        cursor: pointer;
      }
      div {
        margin-left: 10px;
        font-size: 14px;
        user-select: none;
      }
    }
  }
  .app-audio-empty {
    position: absolute;
    width: calc(100% + 170px);
    height: 100%;
    z-index: 9999;
    color: #333;
    display: flex;
    justify-content: center;
    background-color: rgba(0, 0, 0, 0.1);
    font-size: 14px;
    line-height: 190px;
    cursor: not-allowed;
    border-radius: 10px;
  }
}
</style>

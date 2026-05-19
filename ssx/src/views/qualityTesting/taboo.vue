<template>
  <app-panel title="服务忌语" @mouseout="handleMouseOut" :loading="loading">
    <div class="taboo" v-if="dataList.length">
      <div class="wordcloud" ref="wordcloudRef"></div>
      <div class="popover" :style="style">
        {{ popover.count }}
      </div>
    </div>
    <app-empty v-else text="未表述服务忌语" />
  </app-panel>
</template>

<script setup>
import { computed, nextTick, ref, watch } from "vue";
import { getServiceTaboosApi } from "@/api/znzj";
import Wordcloud from "wordcloud";
const props = defineProps({
  params: {
    type: Object,
    required: true
  }
});

const wordcloudRef = ref();
const popover = ref({
  name: "",
  count: 0
});
const popoverPosition = ref({
  left: 0,
  top: 0
});
const loading = ref(false);

const dataList = ref([]);

const style = computed(() => {
  if (popover.value.name) {
    return {
      top: popoverPosition.value.top + "px",
      left: popoverPosition.value.left + "px"
    };
  } else {
    return {
      display: "none"
    };
  }
});

const getFontSize = (weight, max) => {
  let scale = (weight / max) * 36;
  return Math.max(12, scale);
};

const getColor = (fontSize) => {
  let fontRange = [
    [12, 16],
    [17, 20],
    [21, 24],
    [25, 28],
    [29, 32],
    [33, 36]
  ];
  let colorList = [
    "#D7EFFC",
    "#D5DAE3",
    "#46DADB",
    "#00BBDA",
    "#598EEE",
    "#3374EB"
  ];
  let targetIndex = 0;
  fontRange.forEach(([min, max], index) => {
    if (min < fontSize && max >= fontSize) {
      targetIndex = index;
      return;
    }
  });
  return colorList[targetIndex];
};

const init = () => {
  loading.value = true;
  const scroller = document.querySelector(".seatList-container");
  getServiceTaboosApi(props.params).then((res) => {
    loading.value = false;
    const { data } = res;
    dataList.value = data;
    if (!data.length) {
      return;
    }
    nextTick(() => {
      const list = data.map((item) => {
        return [`${item.name}`, item.countInt];
      });
      let max = 0;
      if (list.length) {
        max = Math.max(
          ...list.map((item) => {
            return item[1];
          })
        );
      }
      Wordcloud(wordcloudRef.value, {
        list,
        fontWeight: 600,
        drawOutOfBound: true,
        color: (_word, weight) => {
          return getColor(getFontSize(weight, max));
        },
        weightFactor: (weight) => {
          return getFontSize(weight, max);
        },
        hover: (data, _react, e) => {
          if (data) {
            const { clientX, clientY } = e;
            //实时取 准一些 防止 resize后 位置不准 但是性能会差一些
            const { left, top } = wordcloudRef.value.getBoundingClientRect();
            const [name, count] = data;
            popover.value = {
              name,
              count
            };
            let scrollTop = (scroller && scroller.scrollTop) || 0;
            popoverPosition.value = {
              left: clientX - left,
              top: clientY - top - 45 + scrollTop
            };
          } else {
            popover.value = {
              name: "",
              count: 0
            };
          }
        }
      });
    });
  });
};

const handleMouseOut = () => {
  popover.value.name = "";
};

watch(
  () => props.params,
  () => {
    init();
  },
  {
    immediate: true,
    deep: true
  }
);
</script>

<style lang="scss" scoped>
.taboo {
  width: 100%;
  height: 100%;
  position: relative;
  .wordcloud {
    width: 100%;
    height: 100%;
    overflow: hidden;
    :deep(span) {
      cursor: pointer;
    }
  }
  .popover {
    padding: 4px 10px;
    background-color: #fff;
    color: #666;
    position: absolute;
    z-index: 9999;
    border-radius: 4px;
    max-width: 200px;
    cursor: pointer;
    font-size: 12px;
    line-height: 24px;
    transform: translateX(-50%);
    border: 1px solid #ddd;
    &:after,
    &:before {
      content: "";
      display: block;
      position: absolute;
      bottom: -12px;
      left: 50%;
      width: 0;
      height: 0;
      border-right: 6px solid transparent;
      border-left: 6px solid transparent;
      border-bottom: 6px solid transparent;
      transform: translateX(-50%);
    }
    &:after {
      border-top: 6px solid #ccc; //需要比正常边框 颜色深一点
      z-index: 1;
    }
    &:before {
      border-top: 6px solid #fff;
      bottom: -11px;
      z-index: 2;
    }
  }
}
</style>

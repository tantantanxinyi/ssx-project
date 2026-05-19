<template>
  <app-panel title-position="center">
    <div class="h-[52px] leading-[32px] py-[10px] px-[20px] text-[18px]">
      {{ title }}
    </div>
    <div class="h-[400px] bg-white rounded-[20px]">
      <div v-if="data.length" class="w-full h-full flex">
        <div class="h-full w-[100%]">
          <app-echarts-pie
            ref="chartRef"
            class="w-full h-full"
            :data="data"
            name="占比"
            :name-size="20"
            :center="center"
            :name-position="namePosition"
            :legend="legend"
            :tooltip-formatter="tooltipFormatter"
          />
        </div>
      </div>
      <app-empty v-if="!data.length" />
    </div>
  </app-panel>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  title: {
    type: String,
    default: ""
  },
  data: {
    type: Array,
    default: () => []
  },
  nameText: {
    type: String,
    default: "数量"
  }
});

const center = ["50%", "50%"];
const namePosition = {
  x: "50%",
  y: "center"
};

// const colorMap = [
//   {
//     color: "#BF00BF",
//     name: "安徽省"
//   },
//   {
//     color: "#912EDC",
//     name: "浙江省"
//   },
//   {
//     color: "#2EA1DC",
//     name: "山东省"
//   },
//   {
//     color: "#FFA033",
//     name: "辽宁省"
//   },
//   {
//     color: "#FAFF5D",
//     name: "福建省"
//   },
//   {
//     color: "##44FF95",
//     name: "广东省"
//   },
//   {
//     color: "#21D1FF",
//     name: "四川省"
//   },
//   {
//     color: "#217AFF",
//     name: "陕西省"
//   },
//   {
//     color: "#A25BFF",
//     name: "天津市"
//   },
//   {
//     color: "#A8FF5D",
//     name: "湖南省"
//   },
//   {
//     color: "#CB0ECB",
//     name: "江苏省"
//   },
//   {
//     color: "#342EDC",
//     name: "黑龙江省"
//   },
//   {
//     color: "#2EDCB9",
//     name: "江西省"
//   },
//   {
//     color: "#FFC44D",
//     name: "湖北省"
//   },
//   {
//     color: "#E5FF5D",
//     name: "河南省"
//   },
//   {
//     color: "#21FFF0",
//     name: "海南省"
//   },
//   {
//     color: "#21BBFF",
//     name: "贵州省"
//   },
//   {
//     color: "#406CFF",
//     name: "甘肃省"
//   },
//   {
//     color: "#FA5BFF",
//     name: "河北省"
//   },
//   {
//     color: "#219FFF",
//     name: "云南省"
//   },
//   {
//     color: "#DC2EDC",
//     name: "吉林省"
//   },
//   {
//     color: "#2E68DC",
//     name: "上海市"
//   },
//   {
//     color: "#FF8433",
//     name: "北京市"
//   },
//   {
//     color: "#FFE45D",
//     name: "山西省"
//   },
//   {
//     color: "#21E8FF",
//     name: "重庆市"
//   },
//   {
//     color: "#6B5BFF",
//     name: "青海省"
//   },
//   {
//     color: "#FF40AC",
//     name: "西藏自治区"
//   },
//   {
//     color: "#E740FF",
//     name: "广西壮族自治区"
//   },
//   {
//     color: "##FF4040",
//     name: "澳门特别行政区"
//   },
//   {
//     color: "##EC0000",
//     name: "香港特别行政区"
//   }
// ];

const itemColorMap = computed(() => {
  let map = {};
  props.data.forEach((item) => {
    //const colorItem = colorMap.find((color) => color.name === item.name);
    if (!map[item.name]) {
      map[item.name] = {
        //color: colorItem.color,
        count: item.value
      };
    }
  });
  return map;
});

const legend = computed(() => {
  return {
    right: 40,
    top: 0,
    itemWidth: 10,
    itemHeight: 10,
    orient: "horizontal",
    width: "300px",
    itemGap: 10,
    formatter(name) {
      return `${name} ${itemColorMap.value[name].count}`;
    },
    textStyle: {
      padding: [4, 0, 0, 0],
      rich: {}
    }
  };
});

const tooltipFormatter = (data) => {
  return (
    data.name +
    "<br />" +
    `${props.nameText}:` +
    data.value +
    "<br />" +
    "占比:" +
    data.percent.toFixed2(2) +
    "%"
  );
};
</script>

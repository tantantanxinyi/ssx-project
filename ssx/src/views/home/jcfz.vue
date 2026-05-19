<template>
  <app-panel title="决策辅助" use-bold-title :use-bg="false" class="flex-1">
    <div class="jcfz h-[240px] px-[30px] py-[16px] flex justify-between">
      <div class="jcfz-title mr-[30px]">
        <img src="@/assets/images/home/yjs.png" class="w-[30px] h-[30px]" />
        <img src="@/assets/images/home/yjs-text.png" class="w-[22px]" />
      </div>
      <div class="flex flex-wrap justify-between items-center">
        <div
          v-for="(item, index) in lists"
          :key="item.url"
          :class="{ 'is-disabled': !hasMenuPerm(item.module) }"
          @click="toThird(index, item.url)"
          class="w-[48%] h-[36px] bg-white rounded-[10px] pl-[16px] flex items-center text-[14px] cursor-pointer transition-all duration-200 jcfz-item"
        >
          <img :src="item.img" class="mr-[8px] w-[28px] h-[28px]" />{{
            item.title
          }}
        </div>
      </div>
    </div>
  </app-panel>
</template>

<script setup>
import { ref } from "vue";
import { useStore } from "vuex";
import { aesEncrypt } from "@/utils/safety";
import { handleOpenThird } from "@/utils";
import { saveTracking, moduleList } from "@/utils";
import jcfz1 from "@/assets/images/home/jcfz1.png";
import jcfz2 from "@/assets/images/home/jcfz2.png";
import jcfz3 from "@/assets/images/home/jcfz3.png";
import jcfz4 from "@/assets/images/home/jcfz4.png";
import jcfz5 from "@/assets/images/home/jcfz5.png";
import jcfz6 from "@/assets/images/home/jcfz6.png";
import jcfz7 from "@/assets/images/home/jcfz7.png";
import { hasMenuPerm } from "@/utils/perm";

const store = useStore();
const screen = store.state.user.urls.screen + "/#/index";
const hotTypeList = [
  {
    hotType: 0,
    hotTypeName: "全部热点"
  },
  {
    hotType: 4,
    hotTypeName: "区域集中诉求"
  },
  {
    hotType: 2,
    hotTypeName: "上升较快诉求"
  },
  {
    hotType: 3,
    hotTypeName: "新诉求"
  }
];
const params2 = {
  data: {
    hotType: hotTypeList[0].hotType
  },
  hotTypeName: hotTypeList[0].hotTypeName
};
const params3 = {
  data: {
    hotType: hotTypeList[1].hotType
  },
  hotTypeName: hotTypeList[1].hotTypeName
};
const params4 = {
  data: {
    hotType: hotTypeList[2].hotType
  },
  hotTypeName: hotTypeList[2].hotTypeName
};
const params5 = {
  data: {
    hotType: hotTypeList[3].hotType
  },
  hotTypeName: hotTypeList[3].hotTypeName
};
const url1 = screen + "?to=ssx";
const url2 = `${screen}/rdgl?params=${aesEncrypt(
  JSON.stringify(params2)
)}&to=ssx`;
const url3 = `${screen}/qyjzsq?params=${aesEncrypt(
  JSON.stringify(params3)
)}&to=ssx`;
const url4 = `${screen}/ssjksq?params=${aesEncrypt(
  JSON.stringify(params4)
)}&to=ssx`;
const url5 = `${screen}/xsq?params=${aesEncrypt(
  JSON.stringify(params5)
)}&to=ssx`;
const url6 = `${screen}/qydb?to=ssx`;
const url7 = `${screen}/analyse?to=ssx`;
const lists = ref([
  {
    url: url1,
    title: "全景大屏",
    img: jcfz1,
    module: moduleList.jcfz.yjs.qjdp
  },
  {
    url: url2,
    title: "热点概览",
    img: jcfz2,
    module: moduleList.jcfz.yjs.rdgl
  },
  {
    url: url3,
    title: "区域集中诉求",
    img: jcfz3,
    module: moduleList.jcfz.yjs.qyjzsq
  },
  {
    url: url4,
    title: "上升较快诉求",
    img: jcfz4,
    module: moduleList.jcfz.yjs.ssjksq
  },
  {
    url: url5,
    title: "新诉求",
    img: jcfz5,
    module: moduleList.jcfz.yjs.xsq
  },
  {
    url: url6,
    title: "诉求异地对比",
    img: jcfz6,
    module: moduleList.jcfz.yjs.sqyddb
  },
  {
    url: url7,
    title: "自定义分析",
    img: jcfz7,
    module: moduleList.jcfz.yjs.zdyfx
  }
]);

const toThird = (index, url) => {
  if (!hasMenuPerm(lists.value[index].module)) {
    return;
  }
  saveTracking(lists.value[index].module);
  handleOpenThird(url);
};
</script>

<style lang="scss" scoped>
.jcfz {
  background-image: url("@/assets/images/home/jcfz-bg.png");
  background-size: 100% 100%;
  &:hover {
    .jcfz-title {
      transform: scale(1.2);
    }
  }
  &-title {
    cursor: default;
    transition: transform 0.2s;
    width: 30px;
    font-size: 20px;
    writing-mode: vertical-rl;
    text-orientation: upright;
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
    letter-spacing: 10px;
    white-space: nowrap;
    font-weight: bold;
    font-style: italic;
  }
  &-item {
    &:not(.is-disabled):hover {
      background-color: #3374eb;
      color: #fff;
    }
    &.is-disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  }
}
</style>

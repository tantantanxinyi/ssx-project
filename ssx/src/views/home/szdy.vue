<template>
  <app-panel title="数智答疑" use-bold-title class="flex-1 ml-[20px]">
    <div
      class="szdy pl-[36px] flex flex-col justify-center items-start relative"
    >
      <div class="relative z-10">
        <div
          class="w-[220px] h-[40px] pl-[16px] bg-[#e1eaff] rounded-[10px] text-[14px] mb-[10px] flex items-center justify-start cursor-pointer item item1"
          @click="toJbsc"
          :class="{ 'is-disabled': !hasMenuPerm(moduleList.szdy.jbsc) }"
        >
          <img
            src="@/assets/images/home/szdy1.png"
            class="mr-[8px] pt-[2px]"
          />脚本生成
        </div>

        <div
          class="w-[220px] h-[40px] pl-[16px] bg-[#FFF6DD] rounded-[10px] text-[14px] mb-[10px] flex items-center justify-start cursor-pointer item item2"
          :class="{ 'is-disabled': !hasMenuPerm(moduleList.szdy.spzz) }"
          @click="toVideo"
        >
          <img
            src="@/assets/images/home/szdy2.png"
            class="mr-[8px] pt-[2px]"
          />数字人视频智作
        </div>

        <div
          class="w-[220px] h-[40px] pl-[16px] bg-[#E2FFF4] rounded-[10px] text-[14px] flex items-center justify-start cursor-pointer item item3"
          :class="{ 'is-disabled': !hasMenuPerm(moduleList.szdy.dykj) }"
          @click="toPPT"
        >
          <img
            src="@/assets/images/home/szdy3.png"
            class="mr-[8px] pt-[2px]"
          />答疑课件一键生成（beta）
        </div>
      </div>
      <div class="absolute right-0 bottom-0 bg">
        <img src="@/assets/images/home/szdy-bg.png" class="w-[180px]" />
      </div>
    </div>
  </app-panel>
</template>

<script setup>
import { useStore } from "vuex";
import { handleOpenThird } from "@/utils";
import { saveTracking, moduleList, skipXfxh } from "@/utils";
import { hasMenuPerm } from "@/utils/perm";

const store = useStore();
const url1 = store.state.user.urls.qa + "&ArticleGeneration=true";
const url2 = store.state.user.urls.video;

const toJbsc = () => {
  if (!hasMenuPerm(moduleList.szdy.jbsc)) {
    return;
  }
  saveTracking(moduleList.szdy.jbsc);
  handleOpenThird(url1);
};

const toVideo = () => {
  if (!hasMenuPerm(moduleList.szdy.spzz)) {
    return;
  }
  saveTracking(moduleList.szdy.spzz);
  handleOpenThird(url2);
};

const toPPT = () => {
  if (!hasMenuPerm(moduleList.szdy.dykj)) {
    return;
  }
  saveTracking(moduleList.szdy.dykj);
  skipXfxh();
};
</script>

<style lang="scss" scoped>
.szdy {
  height: 185px;
  background: linear-gradient(
    161deg,
    #fafbfe 7%,
    #fafbfe 7%,
    #ffffff 25%,
    #e1eafd 81%,
    #e0eafd 87%
  );
  border: 1px solid #ffffff;
  border-radius: 10px;
  box-shadow: 0px 3px 6px 0px rgba(200, 213, 240, 0.3);
  overflow: hidden;
  .bg {
    transition: all 0.2s;
  }
  &:hover {
    .bg {
      transform: scale(1.2);
    }
  }
  .item.is-disabled {
    cursor: not-allowed !important;
    opacity: 0.5 !important;
  }
  .item:not(.is-disabled) {
    &:hover {
      color: #3374eb;
    }
    &.item1:hover {
      background: #d5e6ff;
    }
    &.item2:hover {
      background: #ffeccf;
    }
    &.item3:hover {
      background: #cefff0;
    }
  }
}
</style>

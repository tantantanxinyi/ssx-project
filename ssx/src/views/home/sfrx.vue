<template>
  <app-panel title="深度挖掘" :use-bg="false" use-bold-title>
    <div class="grid grid-cols-4 gap-[20px]">
      <div
        v-for="item in srfxList"
        :key="item.name"
        :class="{ 'is-disabled': item.disabled }"
        @click="open(item.disabled, item.url)"
        class="bg-[#f6faff] h-[70px] flex items-center justify-center rounded-[10px] cursor-pointer border border-[transparent] border-solid shadow-[0px_3px_6px_0px_rgba(200,213,240,0.37)] transition-all duration-200 item"
      >
        <img :src="item.icon" class="mr-[16px]" />
        <div class="text-[16px]">{{ item.name }}</div>
      </div>
    </div>
  </app-panel>
</template>

<script setup>
import { handleOpen, moduleList } from "@/utils";
import fx1 from "@/assets/images/home/fx1.png";
import fx2 from "@/assets/images/home/fx2.png";
import fx3 from "@/assets/images/home/fx3.png";
import fx4 from "@/assets/images/home/fx4.png";
import fx5 from "@/assets/images/home/fx5.png";
import fx6 from "@/assets/images/home/fx6.png";
import { hasMenuPerm } from "@/utils/perm";

const srfxList = [
  {
    name: "堵点分析",
    icon: fx1,
    url: "/blockageAnalysis",
    disabled: !hasMenuPerm(moduleList.srfx.ddfx.self)
  },
  {
    name: "异动事件",
    icon: fx2,
    url: "/emergencyAnalysis",
    disabled: !hasMenuPerm(moduleList.srfx.ydsj.self)
  },
  {
    name: "意见建议",
    icon: fx3,
    url: "/opinionSuggestionNew",
    disabled: !hasMenuPerm(moduleList.srfx.yjjy.self)
  },
  {
    name: "智能质检",
    icon: fx4,
    url: "/qualityTesting",
    disabled: !hasMenuPerm(moduleList.srfx.fmal.self)
  },
  {
    name: "投诉举报",
    icon: fx5,
    url: "complainReport",
    disabled: !hasMenuPerm(moduleList.srfx.tsjb.self)
  },
  {
    name: "政策专题（一策式）",
    icon: fx6,
    url: "policyAnalysis",
    disabled: !hasMenuPerm(moduleList.srfx.zczt.self)
  }
];

const open = (disabled, url) => {
  if (!disabled) {
    handleOpen(url);
  }
};
</script>

<style lang="scss" scoped>
.item {
  &.is-disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
  &:not(.is-disabled):hover {
    border-color: #3374eb;
    box-shadow: shadow-[0px_0px_6px_0px_#3374EB];
    color: #3374eb;
    background-color: #d5e6ff;
  }
}
</style>

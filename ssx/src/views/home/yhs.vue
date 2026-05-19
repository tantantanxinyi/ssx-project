<template>
  <app-panel use-bold-title :use-bg="false" class="flex-1 ml-[20px]">
    <template #title></template>
    <div class="flex flex-col justify-between h-[240px]">
      <div
        class="cursor-pointer relative h-[110px] yhs"
        :class="{ 'is-disabled': !hasMenuPerm(moduleList.jcfz.yhs) }"
        @click="toThird(moduleList.jcfz.yhs, url1)"
      >
        <div
          class="w-full h-full overflow-hidden absolute inset-0 flex items-center justify-center"
        >
          <img src="@/assets/images/home/yhs.png" class="h-[28px]" /><img
            src="@/assets/images/home/yhs-text.png"
            class="h-[28px]"
          />
        </div>
      </div>
      <div
        class="cursor-pointer relative h-[110px] yrs"
        :class="{ 'is-disabled': !hasMenuPerm(moduleList.jcfz.yrs) }"
        @click="toThird(moduleList.jcfz.yrs, url2)"
      >
        <div
          class="w-full h-full overflow-hidden absolute inset-0 flex items-center justify-center"
        >
          <img src="@/assets/images/home/yrs.png" class="h-[28px]" />
          <img src="@/assets/images/home/yrs-text.png" class="h-[28px]" />
        </div>
      </div>
    </div>
  </app-panel>
</template>

<script setup>
import { useStore } from "vuex";
import { handleOpenThird } from "@/utils";
import { saveTracking, moduleList } from "@/utils";
import { hasMenuPerm } from "@/utils/perm";

const store = useStore();
const screen = store.state.user.urls.screen + "/#/index";
const url1 = screen + "/yhsfx";
const url2 = screen + "/yrsfx";

const toThird = (code, url) => {
  if (!hasMenuPerm(code)) {
    return;
  }
  saveTracking(code);
  handleOpenThird(url);
};
</script>

<style lang="scss" scoped>
.yhs {
  background-image: url("@/assets/images/home/yhs-bg.png");
}

.yrs {
  background-image: url("@/assets/images/home/yrs-bg.png");
}

.yhs,
.yrs {
  background-size: 100% 100%;
  div {
    transition: all 0.2s;
  }
  &:not(.is-disabled):hover {
    div {
      transform: scale(1.2);
    }
  }
  &.is-disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}
</style>

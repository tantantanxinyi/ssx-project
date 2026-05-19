<template>
  <app-panel
    title="互动助手（待对接征纳互动）"
    use-bold-title
    :use-bg="false"
    class="flex-1 ml-[20px]"
  >
    <div class="flex flex-col justify-between h-[232px] hdzs">
      <div
        class="h-[71px] hdzs-item hdzs-1 flex justify-start items-center pl-[40px] cursor-pointer text-[18px] relative"
        :class="{ 'is-disabled': !hasMenuPerm(moduleList.hdzs.znyd) }"
        @click="toZnyy(moduleList.hdzs.znyd)"
      >
        <img src="@/assets/images/home/hdzs1.png" class="mr-[8px]" />智能应答
        <div class="absolute right-0 top-[2px] bottom-[2px] bg">
          <img src="@/assets/images/home/hdzs-1.png" class="h-[68px]" />
        </div>
      </div>
      <div
        class="h-[71px] hdzs-item hdzs-2 flex justify-start items-center pl-[40px] cursor-pointer text-[18px] relative"
        :class="{ 'is-disabled': !hasMenuPerm(moduleList.hdzs.ssfz) }"
        @click="toZnyy(moduleList.hdzs.ssfz)"
      >
        <img src="@/assets/images/home/hdzs2.png" class="mr-[8px]" />实时辅助
        <div class="absolute right-0 top-[2px] bottom-[2px] bg">
          <img src="@/assets/images/home/hdzs-2.png" class="h-[68px]" />
        </div>
      </div>
      <div
        class="h-[71px] hdzs-item hdzs-3 flex justify-start items-center pl-[40px] cursor-pointer text-[18px] relative"
        :class="{ 'is-disabled': !hasMenuPerm(moduleList.hdzs.sjjk) }"
        @click="toZnyy(moduleList.hdzs.sjjk)"
      >
        <img src="@/assets/images/home/hdzs3.png" class="mr-[8px]" />数据监控
        <div class="absolute right-0 top-[2px] bg">
          <img src="@/assets/images/home/hdzs-3.png" class="h-[68px]" />
        </div>
      </div>
    </div>
  </app-panel>
</template>

<script setup>
import { handleOpenThird } from "@/utils";
import { useStore } from "vuex";
import { saveTracking, moduleList } from "@/utils";
import { hasMenuPerm } from "@/utils/perm";
const store = useStore();
const url1 = store.state.user.urls.saa;

const toZnyy = (code) => {
  if (!hasMenuPerm(code)) {
    return;
  }
  saveTracking(moduleList.hdzs.self);
  handleOpenThird(url1);
};
</script>

<style lang="scss" scoped>
.hdzs-1 {
  background-image: url("@/assets/images/home/hdzs-bg-1.png");
  background-size: 100% 100%;
}
.hdzs-2 {
  background-image: url("@/assets/images/home/hdzs-bg-2.png");
  background-size: 100% 100%;
}
.hdzs-3 {
  background-image: url("@/assets/images/home/hdzs-bg-1.png");
  background-size: 100% 100%;
}

.hdzs-item:not(.is-disabled) {
  .bg {
    transition: all 0.2s;
  }
  &:hover {
    color: #3374eb;
    .bg {
      right: -20px;
    }
  }
}

.hdzs-item.is-disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>

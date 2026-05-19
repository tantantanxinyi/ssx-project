<template>
  <app-panel title="未诉先办" use-bold-title class="flex-1">
    <div
      class="wsxb pl-[36px] flex flex-col justify-center items-start relative"
    >
      <div class="relative z-10">
        <div
          class="w-[220px] h-[40px] pl-[16px] bg-[#e1eaff] rounded-[10px] text-[14px] mb-[10px] flex items-center justify-start cursor-pointer item item1"
          :class="{ 'is-disabled': !hasMenuPerm(moduleList.wsxb.asq.self) }"
          @click="open(moduleList.wsxb.asq.self, '/wsxb/history')"
        >
          <img
            src="@/assets/images/home/wsxb1.png"
            class="mr-[8px]"
          />根据历史诉求研判
        </div>
        <div
          class="w-[220px] h-[40px] pl-[16px] bg-[#e0fcf0] rounded-[10px] text-[14px] flex items-center justify-start cursor-pointer item item2"
          :class="{ 'is-disabled': !hasMenuPerm(moduleList.wsxb.azc.self) }"
          @click="open(moduleList.wsxb.azc.self, '/wsxb/policy')"
        >
          <img
            src="@/assets/images/home/wsxb2.png"
            class="mr-[8px]"
          />根据新政策研判
        </div>
      </div>
      <div class="absolute right-0 bottom-0 bg">
        <img src="@/assets/images/home/wsxb-bg.png" class="w-[140px]" />
      </div>
    </div>
  </app-panel>
</template>

<script setup>
import { handleOpen, moduleList, saveTracking } from "@/utils";
import { hasMenuPerm } from "@/utils/perm";
const open = (code, url) => {
  if (hasMenuPerm(code)) {
    saveTracking(code);
    handleOpen(url);
  }
};
</script>

<style lang="scss" scoped>
.wsxb {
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
}
.item {
  &.is-disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  &:not(.is-disabled) {
    &:hover {
      color: #3374eb;
      &.item1 {
        background-color: #d5e6ff;
      }
      &.item2 {
        background-color: #d5f5e3;
      }
    }
  }
}
</style>

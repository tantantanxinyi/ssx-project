<template>
  <app-panel title="融合分析" class="mt-[40px]" use-bold-title>
    <div class="py-[30px] px-[40px]">
      <div class="flex justify-center mb-[24px] items-center">
        <img src="@/assets/images/home/rh-title.png" />
      </div>
      <div class="flex justify-between pics">
        <img src="@/assets/images/home/rh1.png" class="pic1" />
        <img
          src="@/assets/images/home/rh-arrow.gif"
          class="arrow self-center pic2"
        />
        <img src="@/assets/images/home/rh2.png" class="pic1" />
        <img
          src="@/assets/images/home/rh-arrow.gif"
          class="arrow self-center pic2"
        />
        <img src="@/assets/images/home/rh3.png" class="pic1" />
        <img
          src="@/assets/images/home/rh-arrow.gif"
          class="arrow self-center pic2"
        />
        <img src="@/assets/images/home/rh4.png" class="pic1" />
      </div>
      <div class="flex justify-center mt-[16px]">
        <el-button
          type="primary"
          size="large"
          class="fx-btn"
          @click="handleOpen('/intelligentAnalysis')"
          :disabled="!hasMenuPerm(moduleList.rhfx)"
        >
          开始分析
        </el-button>
      </div>
    </div>
  </app-panel>
</template>

<script setup>
import { handleOpen, moduleList } from "@/utils";
import { hasMenuPerm } from "@/utils/perm";
</script>

<style lang="scss" scoped>
.pics {
  .pic1 {
    width: 180px;
  }
  .pic2 {
    width: 36px;
  }
}
</style>

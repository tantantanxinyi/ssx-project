<template>
  <div class="home pb-[80px]" ref="homeRef">
    <div class="home-top">
      <a href="javascript:;" class="home-logo">
        <img src="@/assets/images/logo.png" alt="logo" />
      </a>
      <div class="home-btns">
        <zygl />
        <app-user />
      </div>
    </div>
    <div class="w-[950px] mx-auto">
      <div class="home-title mb-[50px]">
        <img src="@/assets/images/home/title.png" />
        <div class="mt-[12px] text-[#747577] text-[18px]">
          海量诉求智能化自动化分析处理工具
        </div>
      </div>
      <znfx />
      <sfrx />
      <rhfx />
      <div class="flex justify-between mt-[40px]">
        <wsxb />
        <szdy />
      </div>
      <div class="flex justify-between mt-[40px]">
        <zsgl />
        <hdzs />
      </div>
      <div class="flex justify-between mt-[40px]">
        <jcfz />
        <yhs />
      </div>
    </div>
  </div>
</template>

<script setup>
defineOptions({
  name: "Home"
});
import znfx from "@/views/home/znfx.vue";
import sfrx from "@/views/home/sfrx.vue";
import rhfx from "@/views/home/rhfx.vue";
import wsxb from "@/views/home/wsxb.vue";
import szdy from "@/views/home/szdy.vue";
import zsgl from "@/views/home/zsgl.vue";
import hdzs from "@/views/home/hdzs.vue";
import jcfz from "@/views/home/jcfz.vue";
import yhs from "@/views/home/yhs.vue";
import zygl from "@/views/home/zygl.vue";

// const scrollTop = ref(0);
// const homeRef = ref();

// onActivated(() => {
//   homeRef.value.scrollTop = scrollTop.value;
// });

// onDeactivated(() => {
//   scrollTop.value = homeRef.value.scrollTop;
// });
</script>

<style lang="scss" scoped>
.home {
  width: 100%;
  height: 100%;
  overflow: auto;
  background: url("@/assets/images/bg.png") top center no-repeat;
  background-size: 100% 100%;
  display: flex;
  flex-direction: column;
  &-logo {
    height: 50px;
    img {
      height: 100%;
    }
  }
  &-top {
    width: 100%;
    height: 90px;
    padding: 20px 25px;
    display: flex;
    position: relative;
    z-index: 9;
    margin-bottom: 80px;
  }
  &-btns {
    flex: 1;
    text-align: right;
    font-size: 16px;
    display: flex;
    justify-content: flex-end;
    height: 24px;
    :deep(a) {
      color: #1b2337;
      margin-left: 25px;
      display: flex;
      &.disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      img {
        margin-right: 6px;
      }
    }
  }

  &-title {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-direction: column;
  }

  .fx-btn {
    --el-button-size: 36px;
    padding: 12px 24px;
  }
}
</style>

<template>
  <div class="app-mobile-container flex flex-col">
    <div class="app-mobile-container-header flex-shrink-0 flex justify-between">
      <div class="app-mobile-container-header-logo">
        <img src="@/assets/images/logo-small.png" />
      </div>
      <div class="return-btn" v-if="useBack" @click="handleBack">
        <img src="@/assets/images/return.png" />
        返回
      </div>
    </div>
    <div class="app-mobile-container-slot flex-1">
      <slot></slot>
    </div>
    <div class="app-mobile-container-footer flex-shrink-0" v-if="slots.footer">
      <slot name="footer"></slot>
    </div>
  </div>
</template>

<script setup>
import { useSlots } from "vue";
import { useRouter } from "vue-router";
import { isMobile } from "@/utils";
const router = useRouter();

const props = defineProps({
  useBack: {
    type: Boolean,
    default: true
  },
  onBack: {
    type: Function
  },
  backHome: {
    type: Boolean,
    default: false
  }
});
const slots = useSlots();

const handleToHome = () => {
  router.push({
    name: "Home"
  });
};
const handleBack = () => {
  if (props.backHome) {
    handleToHome();
  } else {
    if (typeof props.onBack === "function") {
      props.onBack();
    } else {
      router.back();
    }
  }
};
</script>

<style lang="scss" scoped>
.app-mobile-container {
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: url("/src/assets/images/page-container.png") left center no-repeat;
  background-size: 100% 100%;
  padding: 1rem;
  &-header {
    &-logo {
      img {
        height: 3rem;
      }
    }
    .return-btn {
      height: 39px;
      display: inline-block;
      padding: 10px;
      background: #d8e6ff;
      border-radius: 4px;
      font-size: 18px;
      color: #3374eb;
      line-height: 1;
      cursor: pointer;
      margin-left: 20px;
    }
  }
  &-slot {
    width: 100%;
    max-width: 1366px;
    margin: 1rem auto 0 auto;
    overflow: auto;
  }
  &-footer {
    width: 100%;
    max-width: 1366px;
    margin: 0 auto;
  }
}
.is-mobile .app-mobile-container {
  background: #f0f4fa;
  &-header {
    &-logo {
      img {
        height: 2rem;
      }
    }
  }
  &-slot,
  &-footer {
    max-width: 100%;
  }
}
</style>

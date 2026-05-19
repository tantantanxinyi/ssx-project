<template>
  <el-config-provider :locale="locale">
    <router-view v-if="isReady" />
  </el-config-provider>
</template>

<script setup>
import { ElConfigProvider } from "element-plus";
import locale from "element-plus/lib/locale/lang/zh-cn.js";
import { nextTick, onMounted, ref } from "vue";
import { useStore } from "vuex";
import { useLogin, isMobile, isOpen } from "@/utils";
import Cookies from "js-cookie";
import { codeDemandSourceChannel } from "@/utils/common";
import { useLongParams } from "@/hooks/useLongParams";
const store = useStore();
const isReady = ref(false);

onMounted(async () => {
  if (isMobile()) {
    document.documentElement.classList.add("is-mobile");
  } else {
    document.documentElement.classList.add("is-pc");
  }
  if (!isOpen()) {
    if (useLogin()) {
      //获取用户信息
      await store.dispatch("user/getUserInfo");

      nextTick(async () => {
        if (store.state.user.info && store.state.user.menu.length) {
          //获取所有行政区划树
          await store.dispatch("areaTree/getAllAreaData");
          await store.dispatch("user/getUrls");
          //获取行政区划树
          await store.dispatch("areaTree/getData");
          await store.dispatch("labelTree/getData");
          await store.dispatch("labelTree/getData2");
        }
        isReady.value = true;
      });
    } else {
      await store.dispatch("user/getUrls");
      //获取行政区划树
      await store.dispatch("areaTree/getData");
      await store.dispatch("labelTree/getData");
      await store.dispatch("labelTree/getData2");
      isReady.value = true;
    }
    //刷新 清空 渠道
    Cookies.set(codeDemandSourceChannel, "");
  } else {
    await store.dispatch("user/getUrls");
    isReady.value = true;
  }
  useLongParams().clearExpired();
});
</script>

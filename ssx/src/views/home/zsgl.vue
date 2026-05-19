<template>
  <app-panel title="知识管理" use-bold-title class="flex-1" :use-bg="false">
    <div class="zsgl">
      <div class="flex">
        <div class="zsxl flex-1 p-[30px] relative">
          <div class="flex items-center text-[18px]">
            <img
              src="@/assets/images/home/zsgl1.png"
              class="mr-[8px]"
            />知识训练
          </div>
          <el-button
            type="primary"
            link
            class="mt-[36px]"
            @click="toZsxl"
            :disabled="!hasMenuPerm(moduleList.zsgl.zsxl)"
          >
            <span class="text-[14px]">去查看 ></span>
          </el-button>
          <div class="bg absolute right-0 bottom-0">
            <img src="@/assets/images/home/zsxl-bg.png" />
          </div>
        </div>
        <div class="wdwd flex-1 ml-[20px] p-[30px] relative">
          <div class="flex items-center text-[18px]">
            <img
              src="@/assets/images/home/zsgl2.png"
              class="mr-[8px]"
            />我的文档
          </div>
          <el-button
            type="primary"
            link
            class="mt-[36px]"
            @click="toWdwd"
            :disabled="!hasMenuPerm(moduleList.zsgl.wdwd)"
          >
            <span class="text-[14px]">去查看 ></span>
          </el-button>
          <div class="bg absolute right-0 bottom-0">
            <img src="@/assets/images/home/wdwd-bg.png" />
          </div>
        </div>
      </div>
    </div>
  </app-panel>
</template>

<script setup>
import { handleOpen, handleOpenThird } from "@/utils";
import { useStore } from "vuex";
import { saveTracking, moduleList } from "@/utils";
import { hasMenuPerm } from "@/utils/perm";
const store = useStore();
const url1 = store.state.user.urls.training;
const url2 = "/document";

const toZsxl = () => {
  if (!hasMenuPerm(moduleList.zsgl.zsxl)) {
    return;
  }
  saveTracking(moduleList.zsgl.zsxl);
  handleOpenThird(url1);
};

const toWdwd = () => {
  if (!hasMenuPerm(moduleList.zsgl.wdwd)) {
    return;
  }
  saveTracking(moduleList.zsgl.wdwd);
  handleOpen(url2);
};
</script>

<style lang="scss" scoped>
.zsxl,
.wdwd {
  height: 232px;
  background: linear-gradient(207deg, #e2ecff 9%, #fafeff 50%);
  border: 1px solid #ffffff;
  border-radius: 10px;
  box-shadow: 0px 3px 6px 0px rgba(200, 213, 240, 0.3);
}

.wdwd {
  background: linear-gradient(208deg, #d6f6ff 7%, #f9ffff 64%);
}

.zsxl,
.wdwd {
  overflow: hidden;
  .bg {
    transition: all 0.2s;
  }
  &:hover {
    .bg {
      transform: scale(1.1);
    }
  }
}
</style>

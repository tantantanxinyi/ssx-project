<template>
  <el-dropdown
    @command="handleCommand"
    v-if="
      hasMenuPerm(moduleList.zygl.qxgl) || hasMenuPerm(moduleList.zygl.yhfx)
    "
  >
    <a href="javascript:;" class="h-[24px] text-[16px] zygl">
      <img src="@/assets/images/zygl.png" class="w-[22px] h-[24px]" />
      <span class="leading-[24px]">资源管理</span>
    </a>
    <template #dropdown>
      <el-dropdown-menu>
        <el-dropdown-item command="1" v-if="hasMenuPerm(moduleList.zygl.qxgl)"
          >权限管理</el-dropdown-item
        >
        <el-dropdown-item command="2" v-if="hasMenuPerm(moduleList.zygl.yhfx)"
          >用户分析</el-dropdown-item
        >
      </el-dropdown-menu>
    </template>
  </el-dropdown>
</template>

<script setup>
import { saveTracking } from "@/utils";
import { useStore } from "vuex";
import { handleOpen, handleOpenThird, moduleList } from "@/utils";
import { hasMenuPerm } from "@/utils/perm";
const store = useStore();
const handleCommand = (command) => {
  if (command === "1") {
    saveTracking(moduleList.zygl.qxgl);
    handleOpenThird(store.state.user.urls.uap);
  } else if (command === "2") {
    saveTracking(moduleList.zygl.yhfx);
    handleOpen("/userAnalysis");
  }
};
</script>

<style lang="scss" scoped>
.zygl.is-disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>

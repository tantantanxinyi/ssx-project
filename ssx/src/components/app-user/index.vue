<template>
  <div class="user" v-if="store.state.user.info?.userName && isUseLogin">
    <el-dropdown @command="handleCommand">
      <div class="user-info">
        <div class="user-info-icon">
          <img src="@/assets/images/avatar.png" alt="" />
        </div>
        <div>{{ store.state.user.info?.userName }}</div>
      </div>
      <template #dropdown>
        <el-dropdown-item command="1" class="user-info-item"
          >　退出　</el-dropdown-item
        >
      </template>
    </el-dropdown>
  </div>
</template>

<script setup>
import { useStore } from "vuex";
import { useLogin } from "@/utils";
import { logoutApi } from "@/api/user";

const store = useStore();
const isUseLogin = useLogin();

const uapUrl = store.state.user.urls.uap;
const handleToUap = () => {
  window.location.replace(uapUrl);
};

const handleCommand = (index) => {
  if (index === "0") {
    handleToUap();
  } else {
    logoutApi();
  }
};
</script>

<style lang="scss" scoped>
.user {
  display: flex;
  padding-left: 20px;
  font-size: 16px;
  .user-info {
    font-size: 16px;
    color: #1b2337;
    display: flex;
    align-items: center;
    cursor: pointer;
    img {
      width: 24px;
      height: 24px;
      margin-right: 6px;
    }
  }
}
</style>

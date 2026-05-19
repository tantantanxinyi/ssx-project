<template>
  <div class="chat" :class="{ disabled: props.disabled }">
    <div class="flex" :class="cls">
      <img src="@/assets/images/avator.png" v-if="role === RoleMap.Assistant" />
      <img src="@/assets/images/user.png" v-else />
      <div class="text">
        <slot></slot>
      </div>
    </div>
    <div v-if="props.role === RoleMap.User" class="chat-options">
      <div class="chat-options-item" @click="handleClick('retry')" title="重试">
        <el-icon><RefreshRight style="color: #787878" /></el-icon>
      </div>
      <div class="chat-options-item" @click="handleClick('copy')" title="复制">
        <el-icon><CopyDocument style="color: #999" /></el-icon>
      </div>
    </div>
  </div>
</template>

<script setup>
import { RoleMap } from "@/hooks/useWebsocket";
import { computed } from "vue";
import { RefreshRight, CopyDocument } from "@element-plus/icons-vue";
import { copyText } from "@/utils";
import { ElMessage } from "element-plus";
const props = defineProps({
  role: {
    type: String,
    default: RoleMap.Assistant
  },
  disabled: {
    type: Boolean,
    default: false
  },
  content: {
    type: String,
    default: ""
  }
});

const emit = defineEmits(["retry"]);

const cls = computed(() => {
  let cls = [];
  if (props.role === RoleMap.Assistant) {
    cls.push("ai");
  } else {
    cls.push("user");
  }
  return cls;
});

const handleClick = async (value) => {
  if (props.disabled) {
    return;
  }
  if (value === "retry") {
    emit("retry", props.content);
    return;
  }
  if (value === "copy") {
    try {
      await copyText(props.content);
      ElMessage.success("复制成功");
    } catch (error) {
      ElMessage.error("复制失败");
    }
  }
};
</script>
<style lang="scss" scoped>
.chat {
  margin-bottom: 32px;
  width: 100%;
  position: relative;
  &:not(.disabled):hover {
    .chat-options {
      opacity: 1;
    }
  }
  .ai {
    flex-direction: row;
    img {
      margin-right: 15px;
    }
  }
  .user {
    flex-direction: row-reverse;
    img {
      margin-left: 16px;
    }
  }
  img {
    width: 36px;
    height: 36px;
  }
  .text {
    padding: 16px;
    background-color: #fff;
    border-radius: 10px;
    font-size: 15px;
    line-height: 1.5;
    box-shadow: 0px 0px 6px 0px rgba(209, 222, 249, 0.35);
    overflow: hidden;
    min-width: 40px;
  }
  &-options {
    position: absolute;
    bottom: -40px;
    right: 52px;
    transform: translateY(-50%);
    display: flex;
    align-items: center;
    opacity: 0;
    &-item {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-left: 4px;
      cursor: pointer;
      &:hover {
        background-color: #e5e5e5;
      }
    }
  }
}
</style>

<template>
  <div class="app-ai">
    <template v-if="!type">
      <div class="app-ai-header">
        <div class="app-ai-header-text">
          <img src="@/assets/images/znzl.png" />
          <span>智能助理</span>
        </div>
      </div>
      <div class="app-ai-body" ref="bodyRef">
        <Chat
          v-for="(item, index) in dialogList"
          :key="index"
          :role="item.role"
          :disabled="isWaiting"
          :content="item.content"
          @retry="handleRetry"
        >
          <app-marked
            :content="item.content"
            :scroll-root="bodyRef"
            :use-default-style="false"
          />
        </Chat>
      </div>
      <div class="app-ai-footer">
        <el-input
          type="textarea"
          placeholder="请在此输入您的问题~"
          resize="none"
          v-model="input"
          :disabled="isWaiting"
          @keydown.enter.prevent="handleAsK"
        />
        <div class="app-ai-footer-btns">
          <div class="btn-left">
            <el-dropdown
              trigger="click"
              :disabled="isWaiting"
              @command="handleCommand"
              popper-class="chat-dropdown-popper"
            >
              <span class="el-dropdown-link">
                {{ option.label }}
                <el-icon class="el-icon--right">
                  <arrow-down />
                </el-icon>
              </span>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item
                    v-for="item in largeModelOptions"
                    :key="item.value"
                    :command="item.value"
                    >{{ item.label }}</el-dropdown-item
                  >
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
          <div class="btn-right">
            <el-button type="primary" @click="handleAsK">
              <span>{{ isWaiting ? "停止回答" : "辅助问答" }}</span>
            </el-button>
          </div>
        </div>
      </div>
    </template>
    <template v-else>
      <div class="app-ai-header" v-if="useTagSwitch">
        <div class="app-ai-header-text">
          <img src="@/assets/images/znzl.png" />
          <span>智能助理</span>
        </div>
        <el-switch
          v-model="switchValue"
          size="large"
          inline-prompt
          active-text="开"
          inactive-text="关"
          @change="changeSwichStatus"
        />
      </div>
      <div class="app-ai-body" ref="bodyRef">
        <Tag
          v-if="switchValue && question"
          :question="question"
          :total="total"
          :default-tags="defaultTags"
          :use-default-tags="useDefaultTags"
          :disabled="disabled"
          :delete-disabled="deleteDisabled"
          :use-report="useReport"
          :req-loading="reqLoading"
          @selected="handleSelected"
          @makeReport="openReport"
          @modifyKeyword="handleModify"
        />
        <app-empty v-else />
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, watch, computed, onMounted } from "vue";
import Tag from "./tag.vue";
import Chat from "./chat.vue";
import { area_default, largeModelOptions } from "@/utils/common";
import { stopOutPut, send, RoleMap } from "@/hooks/useWebsocket";
import { useStore } from "vuex";
const emit = defineEmits([
  "selected",
  "openReport",
  "update:switchVisble",
  "modifyKeyword"
]);

const props = defineProps({
  /**是否展示大模型标签开关 */
  useTagSwitch: {
    type: Boolean,
    default: false
  },
  disabled: {
    type: Boolean,
    default: false
  },
  question: {
    type: String,
    default: ""
  },
  total: {
    type: Number,
    default: 0
  },
  //type===1表示在融合分析里展示的ai助手,不展示大模型标签开关，但展示大模型标签，不展示生成报告按钮和关联度总数
  type: {
    type: Number,
    default: 0
  },
  switchVisble: {
    type: Boolean,
    default: false
  },
  useReport: {
    type: Boolean,
    default: false
  },
  reqLoading: {
    type: Boolean,
    default: true
  },
  deleteDisabled: {
    type: Boolean,
    default: false
  },
  defaultTags: {
    type: Array,
    default: () => []
  },
  useDefaultTags: {
    type: Boolean,
    default: false
  }
});

const input = ref("");
const switchValue = ref(props.switchVisble);
const isWaiting = ref(false);
const bodyRef = ref();
const store = useStore();

const option = computed(() => {
  return largeModelOptions[optionIndex.value];
});
const optionIndex = computed(() => {
  return store.state.chat.optionIndex;
});

const dialogList = computed(() => {
  return store.state.chat.dialogList;
});

const handleCommand = (index) => {
  store.commit("chat/saveOptionIndex", index);
};

const handleSelected = (selected) => {
  emit("selected", selected);
};

const changeSwichStatus = () => {
  //关闭开关 设置选中项为空
  if (!switchValue.value) {
    emit("selected", {
      area: area_default().id,
      labels: []
    });
  }
  emit("update:switchVisble", switchValue.value);
};

const openReport = (hitKeyword) => {
  emit("openReport", hitKeyword);
};

const handleModify = (keyword) => {
  emit("modifyKeyword", keyword);
};

const handleSend = (text) => {
  isWaiting.value = true;
  store.commit("chat/saveOrUpdate", {
    content: text,
    role: RoleMap.User
  });
  scrollToBottom();
  send(
    store.state.chat.dialogList.slice(1),
    (res) => {
      store.commit("chat/saveOrUpdate", {
        sid: res.header.sid,
        content: res.content,
        role: RoleMap.Assistant
      });
      if (res.header.status === 2) {
        isWaiting.value = false;
        stopOutPut();
      }
    },
    option.value.value
  );
  input.value = "";
};

const handleAsK = (e) => {
  e.preventDefault();
  if (isWaiting.value) {
    isWaiting.value = false;
    stopOutPut();
    return;
  }
  if (!input.value) {
    return;
  }
  handleSend(input.value);
};

const scrollToBottom = () => {
  bodyRef.value.scrollTop = bodyRef.value.scrollHeight + 100;
};

const handleRetry = (content) => {
  if (!content) {
    return;
  }
  handleSend(content);
};

onMounted(() => {
  scrollToBottom();
});

watch(
  () => props.switchVisble,
  (val) => {
    switchValue.value = val;
  },
  {
    immediate: true
  }
);
</script>

<style lang="scss" scoped>
.app-ai {
  display: flex;
  flex-direction: column;
  height: 100%;
  &-header {
    flex-shrink: 0;
    height: 40px;
    display: flex;
    align-items: center;
    &-text {
      flex: 1;
      display: flex;
      align-items: center;
      span {
        margin-left: 8px;
        font-size: 18px;
      }
    }
  }
  &-body {
    flex: 1;
    padding: 15px 0;
    overflow: auto;
  }
  &-footer {
    margin-top: 10px;
    height: 140px;
    flex-shrink: 0;
    border: 1px solid rgb(51, 116, 235);
    border-radius: 10px;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    .el-textarea {
      height: 100px;
      :deep(.el-textarea__inner) {
        height: 100%;
        border: none;
        box-shadow: none;
        padding: 12px;
      }
    }
    &-btns {
      border-top: 1px solid #f5f5f5;
      height: 40px;
      display: flex;
      padding: 4px 10px;
      background-color: #fff;
      .btn-left {
        font-size: 14px;
        display: flex;
        align-items: center;
        :deep(.el-dropdown) {
          cursor: pointer;
        }
        :deep(.el-icon) {
          vertical-align: -2px;
        }
        // a {
        //   display: flex;
        //   align-items: center;
        //   margin-right: 20px;
        //   img {
        //     margin-right: 4px;
        //   }
        //   &:nth-child(1) img {
        //     width: 13px;
        //     height: 16px;
        //   }
        //   &:nth-child(2) img {
        //     width: 13px;
        //     height: 15px;
        //   }
        //   &:nth-child(3) img {
        //     width: 15px;
        //     height: 15px;
        //   }
        // }
      }
      .btn-right {
        flex: 1;
        text-align: right;
      }
    }
  }
}
</style>

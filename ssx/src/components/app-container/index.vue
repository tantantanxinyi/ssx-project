<template>
  <div class="app-container" :class="cls">
    <div class="app-container-top">
      <div class="top-left flex flex-shrink-0">
        <a href="javascript:;" class="logo" @click="handleToHome">
          <img src="@/assets/images/logo-small.png" alt="logo" />
        </a>
        <app-title :title="title" v-if="title && title.length" />
      </div>
      <div class="top">
        <slot name="top"></slot>
      </div>
      <div class="top-right">
        <slot name="top-right">
          <el-dropdown @command="handleCommand" v-if="useChannel">
            <div class="top-right-title">
              <div>
                <i
                  :class="`icon_${sourceChannelList[sourceChannelSelected].id}`"
                ></i>
                {{ sourceChannelList[sourceChannelSelected].name }}
              </div>
              <el-icon><CaretBottom class="icon" /></el-icon>
            </div>

            <template #dropdown>
              <el-dropdown-item
                v-for="(item, index) in sourceChannelList"
                :key="index"
                :command="index"
                :disabled="index === sourceChannelSelected"
              >
                <div class="w-full text-center">
                  {{ item.name }}
                </div>
              </el-dropdown-item>
            </template>
          </el-dropdown>
          <div class="return-btn" v-if="useBack" @click="handleBack">
            <img src="@/assets/images/return.png" width="12px" height="12px" />
            返回
          </div>
          <app-user />
        </slot>
      </div>
    </div>
    <div class="app-container-content">
      <div class="app-container-left" v-if="slots.left">
        <slot name="left">
          <!-- <app-menu-list v-bind="$attrs" /> -->
        </slot>
      </div>
      <div class="app-container-center">
        <slot></slot>
      </div>
      <div
        class="app-container-right"
        v-if="slots.right && useRight"
        v-on-click-outside="handleClickOutSide"
      >
        <!-- <div class="cert-wrap" v-show="needCollapse" @click="handleCollpase">
          <span class="icon"
            ><el-icon size="30px"><ArrowLeft /></el-icon
          ></span>
        </div> -->
        <div class="cert-wrap" v-show="needCollapse" @click="handleCollpase">
          <div>{{ isOpen ? "收起" : "展开" }}</div>
        </div>
        <slot name="right">
          <app-right-panel><app-ai /></app-right-panel>
        </slot>
      </div>
    </div>
  </div>
</template>

<script setup>
import {
  computed,
  provide,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  useSlots,
  watch
} from "vue";
import { debounce } from "lodash";
import Cookies from "js-cookie";
import { sourceChannelList, codeDemandSourceChannel } from "@/utils/common";
import { useRouter } from "vue-router";
import { vOnClickOutside } from "@vueuse/components";
const router = useRouter();
const slots = useSlots();
const props = defineProps({
  title: {
    type: Array,
    default: () => []
  },
  useCollapse: {
    type: Boolean,
    default: true
  },
  useChannel: {
    type: Boolean,
    default: true
  },
  useBack: {
    type: Boolean,
    default: false
  },
  useRight: {
    type: Boolean,
    default: true
  },
  useShadow: {
    type: Boolean,
    default: false
  },
  onBack: {
    type: Function
  },
  backHome: {
    type: Boolean,
    default: false
  },
  minWidth: {
    type: String,
    default: "1366px"
  },
  splitWidth: {
    type: Number,
    default: 1440
    //可以设置一个很大的splitWidth, 保证任何时候都是可以展开/收缩
  },
  opened: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(["channel-change"]);
const sourceChannelSelected = ref(0);
const splitWidth = ref(props.splitWidth);
const isOpen = ref(props.opened);
const demandSourceChannel = Cookies.get(codeDemandSourceChannel);
const channelChange = reactive({
  channel: demandSourceChannel ? demandSourceChannel : ""
});

provide("channelChange", channelChange);

let bodyWidth = ref(document.body.clientWidth);
const needCollapse = computed(() => {
  return props.useCollapse && bodyWidth.value < splitWidth.value && slots.right;
});

const cls = computed(() => {
  let base = [""];
  if (needCollapse.value) {
    base.push("app-collapse");
  }
  if (isOpen.value) {
    base.push("app-opened");
  }
  return base;
});

const setCookie = (index = 0) => {
  setSourceChannel(sourceChannelList[index].id, index);
};

const getSelectedIndexById = (id) => {
  if (!id) {
    return 0;
  }
  return sourceChannelList.findIndex((item) => {
    return item.id.toString() === id.toString();
  });
};

const setSourceChannel = (id, index) => {
  if (typeof index === "undefined") {
    index = getSelectedIndexById(id);
  }
  sourceChannelSelected.value = index;
  if (id) {
    Cookies.set(codeDemandSourceChannel, id);
    channelChange.channel = id;
  } else {
    Cookies.remove(codeDemandSourceChannel);
    channelChange.channel = "";
  }
  emit("channel-change");
};

const handleCommand = (index) => {
  setCookie(index);

  // nextTick(() => {
  //   window.location.reload();
  // });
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

const handleCollpase = () => {
  isOpen.value = !isOpen.value;
};

const handleToHome = () => {
  router.push({
    name: "Home"
  });
};

const handleClickOutSide = (e) => {
  //如果是ai的模型选择 dropdown 不 隐藏侧边栏
  const popper = document.querySelector(".chat-dropdown-popper");
  if (popper && popper.contains(e.target)) {
    return;
  }
  if (isOpen.value) {
    isOpen.value = false;
  }
};

const resize = debounce(() => {
  bodyWidth.value = document.body.clientWidth;
}, 300);

onMounted(() => {
  document.documentElement.style.setProperty("--body-minwidth", props.minWidth);
  //如果已经存过了 从cookie 取出来 保持状态
  if (demandSourceChannel) {
    let index = sourceChannelList.findIndex((item) => {
      return item.id.toString() === demandSourceChannel;
    });
    if (index !== -1) {
      sourceChannelSelected.value = index;
    } else {
      sourceChannelSelected.value = 0;
    }
  } else {
    //没有存则把默认的写入cookie
    setCookie(0);
  }
  window.addEventListener("resize", resize);
});

onBeforeUnmount(() => {
  document.documentElement.style.removeProperty("--body-minwidth");
  window.removeEventListener("resize", resize);
});

watch(
  () => props.splitWidth,
  () => {
    splitWidth.value = props.splitWidth;
  }
);

defineExpose({
  setSourceChannel
});
</script>

<style lang="scss" scoped>
.app-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: url("@/assets/images/page-container.png") top center no-repeat;
  background-size: 100% 100%;
  &-top {
    height: 80px;
    padding: 20px 25px 10px;
    display: flex;
    .logo {
      flex-shrink: 0;
      width: 230px;
      position: relative;
      z-index: 999;
      img {
        height: 50px;
      }
    }
    .top {
      flex: 1;
      display: flex;
      justify-content: center;
      align-items: center;
    }

    .top-right {
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: flex-end;
      &-title {
        display: flex;
        align-items: center;
        cursor: pointer;
        // .el-icon {
        //   transform: rotate(90deg);
        //   width: 24px;
        //   height: 24px;
        //   border-radius: 50%;
        //   border: 1px solid #3374eb;
        //   color: #3374eb;
        //   margin-right: 4px;
        // }
        div {
          display: flex;
          align-items: center;
          font-size: 16px;
          img {
            margin-right: 4px;
          }
        }
      }
      .return-btn {
        display: inline-block;
        height: 28px;
        line-height: 28px;
        padding: 0 10px;
        background: #d8e6ff;
        border-radius: 4px;
        font-size: 16px;
        color: #3374eb;
        cursor: pointer;
        margin-left: 20px;
        &:hover {
          background-color: #bfd3fc;
        }
      }
    }
  }
  &-content {
    flex: 1;
    display: flex;
    padding-top: 10px;
    padding-left: 0;
    padding-bottom: 20px;
    position: relative;
    overflow: hidden;
  }
  &-center {
    flex: 1;
    margin: 0 20px;
    background-color: rgba(255, 255, 255, 0.6);
    border-radius: 20px;
    padding: 20px;
    overflow: hidden;
  }
  &-right {
    border-radius: 20px;
    position: relative;
    margin-right: 20px;
    flex-shrink: 0;
    /*.cert-wrap {
      position: absolute;
      top: 50%;
      left: -30px;
      z-index: -1;
      cursor: pointer;
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background-color: #fff;
      display: flex;
      align-items: center;
      box-shadow: 0px 0px 10px 0px rgba(38, 38, 79, 0.1);
      transition: all 0.3s;
      .icon {
        margin-left: 5px;
        display: block;
        width: 30px;
        height: 30px;
        overflow: hidden;
      }
      &:hover {
        background-color: #3374eb;
        .icon {
          color: #fff;
        }
      }
    }*/

    .cert-wrap {
      position: absolute;
      top: 50%;
      left: -40px;
      z-index: 999;
      cursor: pointer;
      width: 40px;
      height: 70px;
      transform: translateY(-50%);
      div {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        z-index: 1;
        text-align: center;
        writing-mode: vertical-rl;
        line-height: 30px;
        color: #fff;
        font-size: 14px;
      }
      &:after {
        content: "";
        display: block;
        width: 100%;
        height: 100%;
        position: absolute;
        top: 0;
        left: 0;
        z-index: 0;
        background-color: var(--el-color-primary);
        transform: perspective(100px) rotateY(-30deg);
        border-top-left-radius: 10px;
        border-bottom-left-radius: 10px;
        transform-origin: right center;
      }

      &:hover {
        &:after {
          opacity: 0.9;
        }
      }
    }
  }
  &.app-collapse {
    .app-container-right {
      position: absolute;
      right: -20px;
      top: 10px;
      z-index: 999;
      //content 的padding
      height: calc(100% - 30px);
      transition: transform 0.3s;
      transform: translateX(100%);
    }
    &.app-opened {
      .app-container-right {
        transform: translateX(0);
        background: #fff url("@/assets/images/page-container.png") top right
          no-repeat;
        background-size: auto 100%;
      }
      /*.cert-wrap {
        clip-path: inset(-10px 50% 0 -10px);
        .icon {
          transform: rotate(180deg);
        }
      }*/
    }
  }
}
</style>

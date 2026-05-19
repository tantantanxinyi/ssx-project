<template>
  <div class="chat-list" ref="chatRef" :style="style" :class="cls">
    <div
      v-for="(chat, index) in list"
      :key="index"
      :class="{ a: chat.title === 'a', q: chat.title === 'q' }"
    >
      <img src="@/assets/images/user1.png" v-if="chat.title === 'a'" />
      <img src="@/assets/images/user.png" v-if="chat.title === 'q'" />
      <slot name="a" v-if="chat.title === 'a'" v-bind="chat">
        <div v-html="chat.content" :style="aStyle" class="chat-default"></div>
      </slot>
      <slot name="q" v-else v-bind="chat">
        <div v-html="chat.content" :style="qStyle" class="chat-default"></div>
      </slot>
    </div>
  </div>
</template>

<script setup>
import { cloneDeep } from "lodash";
import { computed, watch, ref } from "vue";

const props = defineProps({
  chatList: {
    type: Array,
    default: () => []
  },
  background: {
    type: String,
    default: "transparent"
  },
  height: {
    type: String,
    default: "auto"
  },
  keyword: {
    type: String,
    default: ""
  },
  keywordIndex: {
    type: Number,
    default: -1
  },
  questionColor: {
    type: String,
    default: "#333"
  },
  questionBackground: {
    type: String,
    default: "#fff"
  },
  answerColor: {
    type: String,
    default: "#fff"
  },
  answerBackground: {
    type: String,
    default: "#3374EB"
  },
  positionType: {
    type: Number,
    default: 0
  },
  chatMaxWidth: {
    type: String,
    default: "80%"
  },
  gap: {
    type: String,
    default: "16px"
  }
});

const chatRef = ref();
let orgList = cloneDeep(props.chatList);
const list = ref(orgList);
const totalHits = ref(0);

const cls = computed(() => {
  return `position-type-${props.positionType}`;
});

const style = computed(() => {
  return {
    backGround: props.background,
    height: props.height
  };
});

const qStyle = computed(() => {
  return {
    background: props.questionBackground,
    color: props.questionColor,
    maxWidth: props.chatMaxWidth
  };
});

const aStyle = computed(() => {
  return {
    background: props.answerBackground,
    color: props.answerColor,
    maxWidth: props.chatMaxWidth
  };
});

const createSearch = () => {
  totalHits.value = 0;
  if (!props.keyword) {
    list.value = orgList;
    return;
  }
  const regExp = new RegExp("(" + props.keyword + ")", "ig");
  list.value = orgList.map((item) => {
    const matches = item.content.match(regExp);
    if (matches) {
      totalHits.value += matches.length;
    }
    //所有命中的关键字加高亮
    return {
      title: item.title,
      content: item.content.replace(regExp, "<span class='highlight'>$1</span>")
    };
  });
};

const changeIndex = () => {
  const highlightList = chatRef.value.querySelectorAll(".highlight");
  highlightList.forEach((item) => {
    item.classList.remove("current");
  });
  if (props.keywordIndex > -1) {
    const current = highlightList[props.keywordIndex];
    const height = chatRef.value.offsetHeight;
    const scrollTop = current.offsetTop;
    //添加当前命中的元素的高亮
    current.classList.add("current");
    //滚动到对应位置
    chatRef.value.scrollTop = scrollTop - height;
  }
};

const getHits = () => {
  return totalHits.value;
};

watch(
  () => props.keyword,
  () => {
    createSearch();
  }
);

watch(
  () => props.keywordIndex,
  () => {
    changeIndex();
  }
);

watch(
  () => props.chatList,
  () => {
    orgList = cloneDeep(props.chatList);
    list.value = orgList;
    createSearch();
  },
  {
    deep: true
  }
);

defineExpose({
  getHits
});
</script>

<style lang="scss" scoped>
.chat-list {
  display: flex;
  flex-direction: column;
  overflow: auto;
  font-size: 14px;
  :deep(.highlight) {
    background-color: #ffff00;
    color: #000;
    &.current {
      background-color: #ff9632;
    }
  }
  .a,
  .q {
    display: flex;
    margin-bottom: v-bind(gap);
    &:last-child {
      margin-bottom: 0;
    }
    img {
      flex-shrink: 0;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      overflow: hidden;
      border: 1px solid #f1f1f1;
    }
    .chat-default {
      border-radius: 10px;
      padding: 10px;
      line-height: 24px;
    }
  }
  &.position-type-0 {
    .a {
      flex-direction: row-reverse;
      justify-content: flex-start;
      .chat-default {
        margin-right: 10px;
      }
    }
    .q {
      justify-content: flex-start;
      .chat-default {
        margin-left: 10px;
      }
    }
  }

  &.position-type-1 {
    .q {
      flex-direction: row-reverse;
      justify-content: flex-start;
      .chat-default {
        margin-right: 10px;
      }
    }
    .a {
      justify-content: flex-start;
      .chat-default {
        margin-left: 10px;
      }
    }
  }
}
</style>

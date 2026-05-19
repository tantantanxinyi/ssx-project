<template>
  <div class="app-marked" ref="markedRef">
    <template v-if="!loading && !error && !empty">
      <div
        class="marked-reasoning"
        :class="cls"
        v-html="rhtml"
        v-if="!html || keepThinking"
      ></div>
      <div class="marked" :class="cls" v-html="html"></div>
    </template>
    <template v-else-if="error">
      <div class="app-marked-error">
        <div>请求异常，异常原因为：{{ errorMessage }}</div>
      </div>
    </template>
    <template v-else-if="loading">
      <app-loading flex />
    </template>
    <template v-else-if="empty">
      <app-empty />
    </template>
  </div>
</template>

<script setup>
import { computed, watch, ref, nextTick } from "vue";
import { marked } from "marked";
import fixedMarked from "@/utils/fixed-marked";
marked.use(fixedMarked);
const props = defineProps({
  content: {
    type: [String, Array],
    required: true
  },
  reasoningContent: {
    type: [String, Array],
    default: ""
  },
  scrollRoot: {
    type: Object,
    default: null
  },
  useDefaultStyle: {
    type: Boolean,
    default: true
  },
  error: {
    type: Boolean,
    default: false
  },
  loading: {
    type: Boolean,
    default: false
  },
  errorMessage: {
    type: String,
    default: "请求异常"
  },
  keepThinking: {
    type: Boolean,
    default: false
  }
});

const markedRef = ref();

const html = computed(() => {
  const content =
    typeof props.content === "string" ? props.content : props.content.join("");
  return marked.parse(
    content.replace(/^\s*\|/gm, "|").replace(/\[\^\d+\^\]/g, ""),
    {
      breaks: false
    }
  );
});

const rhtml = computed(() => {
  const content =
    typeof props.reasoningContent === "string"
      ? props.reasoningContent
      : props.reasoningContent.join("");
  return marked.parse(
    content.replace(/^\s*\|/gm, "|").replace(/\[\^\d+\^\]/g, ""),
    {
      breaks: false
    }
  );
});

const empty = computed(() => {
  return !props.content?.length && !props.reasoningContent?.length;
});

const cls = computed(() => {
  if (props.useDefaultStyle) {
    return "styled";
  }
  return "";
});

const getHtml = () => {
  const clone = markedRef.value.cloneNode(true);
  const markedReasoning = clone.querySelector(".marked-reasoning");
  if (markedReasoning) {
    markedReasoning.remove();
  }
  return clone.outerHTML;
};

const setMarkedRender = () => {
  const renderer = {
    space() {
      return "";
    },
    // paragraph(opt) {
    //   if (!opt.tokens.length) {
    //     return "";
    //   } else {
    //     //段落 忽略br标签，使用P标签换行
    //     return opt.tokens
    //       .filter((item) => item.type !== "br")
    //       .map((item) => {
    //         return `<p>${item.text.replace(/　/g, "")}</p>`;
    //       })
    //       .join("");
    //   }
    // },
    paragraph(text) {
      //text = text.replace(/\*\*(.*?)\*\*/g, "<b>$1</b>");
      //p 不能加class 否则word首行缩进会有问题
      if (text.indexOf("<br>") !== -1 || text.indexOf("</br>") !== -1) {
        const txtes = text.split("<br>").join("").split("</br>");
        return txtes.map((item) => `<p>${item}</p>`).join("");
      } else {
        return `<p>${text}</p>`;
      }
    },
    heading(text, depth) {
      return `<h${depth} class='heading-${depth}'>${text}</h${depth}>`;
    },
    // list(text, isordered) {
    //   text = text.replace(
    //     /<li>/g,
    //     `<li class="${isordered ? "ol-li" : "ul-li"}">`
    //   );
    //   return isordered
    //     ? `<ol class="ol">${text}</ol>`
    //     : `<ul class="ul">${text}</ul>`;
    // },
    listitem(text) {
      //li里面直接包含p标签，word格式会异常
      text = text.replace(/<p>/g, "").replace(/<\/p>/g, "");
      //li里面直接包含table，word解析会异常
      const index = text.indexOf("<table>");
      if (index > -1) {
        const coreText = text.substring(0, index);
        const tableText = text.substring(index);
        return `<li>${coreText}</li>${tableText}`;
      } else {
        return `<li>${text}</li>`;
      }
    }
  };
  marked.use({ renderer });
};

watch(
  () => [props.content, props.reasoningContent],
  () => {
    if (
      props.scrollRoot &&
      props.scrollRoot.scrollHeight > props.scrollRoot.clientHeight
    ) {
      nextTick(() => {
        props.scrollRoot.scrollTop =
          props.scrollRoot.scrollHeight - props.scrollRoot.clientHeight;
      });
    }
  },
  {
    deep: true
  }
);

defineExpose({
  getHtml
});

setMarkedRender();
</script>

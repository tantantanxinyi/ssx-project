<template>
  <div class="mindmap-container" ref="containerRef" :class="{ active: active }">
    <div v-show="!isEmpty" ref="mindmapEl" class="jsmind-container"></div>
    <app-empty v-show="isEmpty"></app-empty>
  </div>
</template>

<script setup>
import {
  ref,
  onMounted,
  onBeforeUnmount,
  computed,
  watch,
  nextTick
} from "vue";
import jsMind from "jsmind";
import { cloneDeep, debounce } from "lodash";

import { guid } from "@/utils/guid";

const props = defineProps({
  data: {
    type: Object,
    default: () => {}
  },
  options: {
    type: Object,
    default: () => {}
  },
  depth: {
    type: Number,
    default: 2
  },
  customRender: {
    type: Function,
    default: () => {}
  }
});

const emits = defineEmits(["click", "loaded"]);
const active = ref(false);

const mindmapEl = ref(null);
const containerRef = ref();
let jm = null;
let isInitialized = false;

const isEmpty = computed(() => {
  return Object.keys(props.data).length === 0;
});

const options = computed(() => {
  const defaulfOption = {
    container: mindmapEl.value,
    theme: "custom",
    editable: false,
    layout: {
      hspace: 40,
      vspace: 20,
      pspace: 13
    },
    view: {
      enable_selected: false,
      hide_scrollbars_when_draggable: false,
      draggable: true,
      node_overflow: "wrap",
      zoom: {
        min: 0.5,
        max: 10,
        step: 0.1
      },
      custom_node_render(jm, element, node) {
        return typeof props.customRender === "function"
          ? props.customRender(jm, element, node)
          : false;
      }
    }
  };
  return Object.assign(defaulfOption, props.options);
});

const handleData = (mineData) => {
  //收起所有节点
  //添加id
  const setExpandedStatus = (data) => {
    data.forEach((cd) => {
      cd.expanded = false;
      if (!cd.id) {
        cd.id = guid.newGUID();
      }
      if (cd.children && cd.children.length) {
        cd.children = setExpandedStatus(cd.children);
      }
    });
    return data;
  };
  const { data } = mineData;
  data.expanded = false;
  if (!data.id) {
    data.id = guid.newGUID();
  }
  const children = data.children;
  if (children && children.length) {
    data.children = setExpandedStatus(children);
  }
  return cloneDeep(mineData);
};

// 初始化思维导图
const initMindMap = () => {
  // 如果已经初始化，直接返回
  if (isInitialized) {
    return;
  }
  jm = new jsMind(options.value);
  jm.show(handleData(props.data));
  jm.expand_to_depth(props.depth);

  nextTick(() => {
    // 添加节点点击事件监听
    jm.add_event_listener((_type, info) => {
      const { evt, node: nodeId } = info;
      if (!nodeId) {
        return;
      }
      // 处理节点点击事件，例如触发自定义事件或执行其他操作
      if (evt === "select_node") {
        emits("click", jm.get_node(nodeId));
      }
      if (evt === "expand_node" || evt === "collapse_node") {
        setPaddingTop();
      }
    });
    emits("loaded");
  });

  isInitialized = true;
};

const resize = debounce(() => {
  if (jm) {
    jm.resize();
  }
}, 100);

watch(
  () => props.data,
  (val) => {
    if (Object.keys(val).length) {
      nextTick(() => {
        initMindMap();
      });
    }
  },
  { deep: true, immediate: true }
);

const getInstance = () => {
  return jm;
};

const setPaddingTop = () => {
  const inner =
    containerRef.value && containerRef.value.querySelector(".jsmind-inner");
  if (inner) {
    const { clientHeight } = inner;
    const jsmind = inner.querySelector(".jsmind");
    if (!jsmind) {
      return;
    }
    const { height: jsmindHeight } = jsmind.getBoundingClientRect();
    if (clientHeight > jsmindHeight) {
      const diff = (clientHeight - jsmindHeight) / 2;
      inner.style.paddingTop = `${diff}px`;
    } else {
      inner.style.paddingTop = 0;
    }
  }
};

const layout = () => {
  active.value = false;
  setTimeout(() => {
    const inner =
      containerRef.value && containerRef.value.querySelector(".jsmind-inner");
    if (inner) {
      const { clientWidth, clientHeight } = inner;
      const root = inner.querySelector("jmnodes").querySelector("jmnode.root");
      if (!root) {
        return;
      }
      const { left: pl, top: pt } = root.style;
      const left = parseInt(pl) || 0;
      const top = parseInt(pt) || 0;
      const { width, height } = root.getBoundingClientRect();
      inner.scrollTop = top - clientHeight / 2 + height / 2;
      inner.scrollLeft = left - clientWidth / 2 + width / 2;
      setPaddingTop();
    }
    nextTick(() => {
      active.value = true;
    });
  }, 500);
};

onMounted(() => {
  window.addEventListener("resize", resize);
  layout();
});

onBeforeUnmount(() => {
  window.removeEventListener("resize", resize);
});

defineExpose({
  getInstance,
  layout
});
</script>

<style lang="scss" scoped>
.mindmap-container {
  width: 100%;
  height: 100%;
  position: relative;
  z-index: -1;
  &.active {
    z-index: 999;
  }

  .jsmind-container {
    width: 100%;
    height: 100%;
    border-radius: 8px;
    background: #fff;

    :deep(.jsmind-inner) {
      overflow-y: auto !important;
      overflow-x: hidden !important;

      &::-webkit-scrollbar {
        width: 8px !important;
        height: 8px !important;
      }
      // 调整连接线样式
      .jsmind-line {
        stroke-width: 2px;
      }

      // 调整节点样式
      jmnode {
        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
        transition: all 0.3s;
        padding: 0;
        overflow: hidden;
        background-color: transparent;
        cursor: default !important;
        div.node-item {
          padding: 10px;
        }

        &:hover {
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }
        cursor: move;
        user-select: none;
        &.selected {
          color: inherit !important;
          user-select: none;
          background-color: transparent;
          &:after {
            width: calc(100% - 4px);
            height: calc(100% - 4px);
            content: "";
            position: absolute;
            top: 0;
            left: 0;
            border: 2px solid #11f;
            border-radius: 2px;
            z-index: 11;
          }
        }
      }
      jmroot {
        font-weight: bold;
      }
      jmexpander {
        line-height: 9px;
      }
    }
  }
}
</style>

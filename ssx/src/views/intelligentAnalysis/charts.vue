<template>
  <div class="intel-charts">
    <div class="intel-charts-top">
      <span class="intel-charts-select-count" v-show="selectedCount > 0">
        已选{{ selectedCount }}个
      </span>
      <app-select-popover
        class="select-popover-item"
        v-for="key in Object.keys(chartSelectOptionsMap)"
        :key="key"
        multiple
        v-model="selectValueMap[key]"
        :options="chartSelectOptionsMap[key].list"
        :label="chartSelectOptionsMap[key].name"
        @selected="handleSelected"
        @unselected="handleUnselected"
      />
    </div>
    <app-empty
      v-if="selectedCount === 0"
      :text="text"
      class="w-full"
    ></app-empty>
    <div class="intel-charts-list use-scrollbar" v-show="selectedCount > 0">
      <Sqzl
        :params="params"
        class="grid-item"
        v-if="isShow('sqzl')"
        ref="sqzlRef"
        @ready="setReady('sqzl')"
        :request-fn="getSqlAndHb"
      />
      <Xqlqs
        :params="params"
        class="grid-item"
        v-if="isShow('xqlqs')"
        ref="xqlqsRef"
        :request-fn="getSqybqx"
        @ready="setReady('xqlqs')"
      />
      <Dyfbqk
        :params="params"
        :areaCode="areaCode"
        class="grid-item"
        v-if="isShow('dyfbqk')"
        ref="dyfbqkRef"
        @ready="setReady('dyfbqk')"
      />

      <Sqrzl
        :params="params"
        class="grid-item"
        v-if="isShow('sqrzl')"
        ref="sqrzlRef"
        @ready="setReady('sqrzl')"
      />
      <Sqrsflx
        :params="params"
        class="grid-item"
        v-if="isShow('sqrsflx')"
        ref="sqrsflxRef"
        @ready="setReady('sqrsflx')"
      />
      <Szscztlx
        :params="params"
        class="grid-item"
        v-if="isShow('szscztlx')"
        ref="szscztlxRef"
        @ready="setReady('szscztlx')"
      />
      <Qyhx
        :params="params"
        class="grid-item"
        v-if="isShow('qyhx')"
        ref="qyhxRef"
        @ready="setReady('qyhx')"
      />
      <Hyfb
        :params="params"
        class="grid-item"
        v-if="isShow('hyfb')"
        ref="hyfbRef"
        @ready="setReady('hyfb')"
      />
      <Nsxy
        :params="params"
        class="grid-item"
        v-if="isShow('nsxy')"
        ref="nsxyRef"
        @ready="setReady('nsxy')"
      />

      <Sfzl
        :params="params"
        class="grid-item"
        v-if="isShow('sfzl')"
        ref="sfzlRef"
        @ready="setReady('sfzl')"
      />
      <Bsjd
        :params="params"
        class="grid-item"
        v-if="isShow('bsjd')"
        ref="bsjdRef"
        @ready="setReady('bsjd')"
      />
      <Bsqd
        :params="params"
        class="grid-item"
        v-if="isShow('bsqd')"
        ref="bsqdRef"
        @ready="setReady('bsqd')"
      />
      <Ywsx
        :params="params"
        class="grid-item"
        v-if="isShow('ywsx')"
        ref="ywsxRef"
        @ready="setReady('ywsx')"
      />
      <Zcjc
        :params="params"
        class="grid-item"
        v-if="isShow('zcjc')"
        ref="zcjcRef"
        @ready="setReady('zcjc')"
      />
      <Jjqk
        :params="params"
        class="grid-item"
        v-if="isShow('jjqk')"
        ref="jjqkRef"
        @ready="setReady('jjqk')"
      />
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { chartSelectOptionsMap } from "@/utils/common";
import { getSqlAndHb, getSqybqx } from "@/api/sjtj";
import Sqzl from "@/components/charts/sqzl.vue";
import Xqlqs from "@/components/charts/xqlqs.vue";
import Sqrzl from "@/components/charts/sqrzl.vue";
import Qyhx from "@/components/charts/qyhx.vue";
import Bsjd from "@/components/charts/bsjd.vue";
import Bsqd from "@/components/charts/bsqd.vue";
import Ywsx from "@/components/charts/ywsx.vue";
import Hyfb from "@/components/charts/hyfb.vue";
import Zcjc from "@/components/charts/zcjc.vue";

import Szscztlx from "@/components/charts/szscztlx.vue";
import Nsxy from "@/components/charts/nsxy.vue";
import Jjqk from "@/components/charts/jjqk.vue";
import Sfzl from "@/components/charts/sfzl.vue";
import Sqrsflx from "@/components/charts/sqrsflx.vue";
import Dyfbqk from "@/components/charts/dyfbqk.vue";
const emit = defineEmits(["unready", "ready"]);
const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  },
  areaCode: {
    type: [String, Number],
    required: true
  },
  text: {
    type: String,
    default: "暂无数据"
  }
});

const selectValueMap = ref({
  sql: ["sqzl", "xqlqs", "dyfbqk"],
  sqr: ["sqrzl", "sqrsflx", "szscztlx", "qyhx", "hyfb", "nsxy"],
  sqfw: ["sfzl", "bsjd", "bsqd", "ywsx", "zcjc", "jjqk"]
});

const sqzlRef = ref();
const sqrzlRef = ref();
const xqlqsRef = ref();
const dyfbqkRef = ref();
const sqrsflxRef = ref();
const szscztlxRef = ref();
const qyhxRef = ref();
const hyfbRef = ref();
const nsxyRef = ref();
const sfzlRef = ref();
const bsjdRef = ref();
const bsqdRef = ref();
const ywsxRef = ref();
const zcjcRef = ref();
const jjqkRef = ref();

const keyRefMap = {
  sqzl: sqzlRef,
  sqrzl: sqrzlRef,
  xqlqs: xqlqsRef,
  dyfbqk: dyfbqkRef,
  sqrsflx: sqrsflxRef,
  szscztlx: szscztlxRef,
  qyhx: qyhxRef,
  hyfb: hyfbRef,
  nsxy: nsxyRef,
  sfzl: sfzlRef,
  bsjd: bsjdRef,
  bsqd: bsqdRef,
  ywsx: ywsxRef,
  zcjc: zcjcRef,
  jjqk: jjqkRef
};

const readyList = ref([]);

const selectedKeys = computed(() => {
  let keys = [];
  Object.keys(selectValueMap.value).forEach((key) => {
    keys = keys.concat(selectValueMap.value[key]);
  });
  return keys;
});

const selectedCount = computed(() => {
  return selectedKeys.value.length;
});

const isShow = computed(() => {
  return (key) => {
    return selectedKeys.value.includes(key);
  };
});

const handleSelected = () => {
  //有新的加入 unReady
  emit("unready");
};

const handleUnselected = (val) => {
  //删除已选择 删除 readyList 对应的值
  readyList.value = readyList.value.filter((item) => {
    return item !== val;
  });
};

const setReady = (key) => {
  if (selectedKeys.value.includes(key)) {
    readyList.value.push(key);
  }
  if (readyList.value.length === selectedKeys.value.length) {
    emit("ready");
  }
};

const getData = async (includeImage = true) => {
  return new Promise(async (resolve, reject) => {
    let sks = selectedKeys.value;
    let result = {};
    for (let t = 0; t < sks.length; t++) {
      let key = sks[t];
      let ref = keyRefMap[key];
      let fn = ref && ref.value.getChartInfo;
      if (typeof fn === "function") {
        try {
          result[key] = await fn(includeImage);
        } catch (e) {
          reject(e);
        }
      }
    }
    resolve(result);
  });
};

const getAllData = async () => {
  return new Promise(async (resolve, reject) => {
    const keys = Object.keys(keyRefMap);
    const length = keys.length;
    let result = {};
    for (let t = 0; t < length; t++) {
      let key = keys[t];
      let fn = ref && keyRefMap[key].value.getChartInfo;
      if (typeof fn === "function") {
        result[key] = await fn().catch((e) => {
          reject(e);
        });
      }
    }
    resolve(result);
  });
};

const getSelectedChartKeys = () => {
  return selectValueMap.value;
};

const setSelectedChartKeys = (keyMap) => {
  selectValueMap.value = keyMap;
};

watch(
  () => props.params,
  () => {
    readyList.value = [];
    emit("unready");
  }
);
defineExpose({
  getData,
  getAllData,
  getSelectedChartKeys,
  setSelectedChartKeys
});
</script>

<style lang="scss" scoped>
.intel-charts {
  height: 100%;
  display: flex;
  flex-direction: column;
  &-top {
    flex-shrink: 0;
    display: flex;
    padding: 10px 20px;
    justify-content: flex-end;
    :deep(.select-popover-item) {
      margin-left: 10px;
    }
    .intel-charts-select-count {
      margin-right: 10px;
    }
  }
  &-list {
    padding: 20px;
    flex: 1;
    overflow: auto;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    grid-template-rows: repeat(auto-fill, 236px);
    grid-gap: 20px;
    .grid-item {
      //必须指定高度 否则  grid 不会出现滚动条
      height: 236px;
      //必须加 否则 子元素无法拿到固定宽  文本过长 会影响到item 也无所使用 省略号
      overflow: hidden;
    }
  }
}

@media screen and (max-width: 1600px) {
  .intel-charts-list {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>

<template>
  <div class="grid grid-cols-2 overflow-y-auto h-full absolute -z-10">
    <Sqzl
      v-if="isShow('sqzl')"
      :params="chartParams"
      class="grid-item"
      ref="sqzlRef"
      @ready="handleReady('sqzl')"
      :request-fn="getHotDemandTotalApi"
    />
    <Xqlqs
      v-if="isShow('xqlqs')"
      :params="chartParams"
      :request-fn="wtfxSql"
      class="grid-item"
      ref="xqlqsRef"
      :useDateChange="false"
      @ready="handleReady('xqlqs')"
    />
    <!-- <Sqrsflx
      v-if="isShow('sqrsflx')"
      :params="chartParams"
      class="grid-item"
      ref="sqrsflxRef"
      @ready="handleReady('sqrsflx')"
    ></Sqrsflx>
    <Qyhx
      v-if="isShow('qyhx')"
      :params="chartParams"
      class="grid-item"
      ref="qyhxRef"
      @ready="handleReady('qyhx')"
    ></Qyhx>
    <Szscztlx
      v-if="isShow('szscztlx')"
      :params="chartParams"
      class="grid-item"
      ref="szscztlxRef"
      @ready="handleReady('szscztlx')"
    ></Szscztlx>
    <Hyfb
      v-if="isShow('hyfb')"
      :params="chartParams"
      class="grid-item"
      ref="hyfbRef"
      @ready="handleReady('hyfb')"
    ></Hyfb>
    <Nsxy
      v-if="isShow('nsxy')"
      :params="chartParams"
      class="grid-item"
      ref="nsxyRef"
      @ready="handleReady('nsxy')"
    ></Nsxy>
    <Sfzl
      v-if="isShow('sfzl')"
      :params="chartParams"
      class="grid-item"
      ref="sfzlRef"
      @ready="handleReady('sfzl')"
    ></Sfzl>
    <Bsjd
      v-if="isShow('bsjd')"
      :params="chartParams"
      class="grid-item"
      ref="bsjdRef"
      @ready="handleReady('bsjd')"
    ></Bsjd>
    <Bsqd
      v-if="isShow('bsqd')"
      :params="chartParams"
      class="grid-item"
      ref="bsqdRef"
      @ready="handleReady('bsqd')"
    ></Bsqd>
    <Ywsx
      v-if="isShow('ywsx')"
      :params="chartParams"
      class="grid-item"
      ref="ywsxRef"
      @ready="handleReady('ywsx')"
    ></Ywsx>
    <Zcjc
      v-if="isShow('zcjc')"
      :params="chartParams"
      class="grid-item"
      ref="zcjcRef"
      @ready="handleReady('zcjc')"
    ></Zcjc>
    <Jjqk
      v-if="isShow('jjqk')"
      :params="chartParams"
      class="grid-item"
      ref="jjqkRef"
      @ready="handleReady('jjqk')"
    ></Jjqk> -->
  </div>
</template>
<script setup>
import { computed, nextTick, onMounted, ref, toRefs, watch } from "vue";

import Sqzl from "@/components/charts/sqzl.vue";
import Xqlqs from "@/components/charts/xqlqs.vue";
import { wtfxSql, getHotDemandTotalApi } from "@/api/wtfx";
// import Qyhx from "@/components/charts/qyhx.vue";
// import Bsjd from "@/components/charts/bsjd.vue";
// import Bsqd from "@/components/charts/bsqd.vue";
// import Ywsx from "@/components/charts/ywsx.vue";
// import Hyfb from "@/components/charts/hyfb.vue";
// import Zcjc from "@/components/charts/zcjc.vue";

// import Szscztlx from "@/components/charts/szscztlx.vue";
// import Nsxy from "@/components/charts/nsxy.vue";
// import Jjqk from "@/components/charts/jjqk.vue";
// import Sfzl from "@/components/charts/sfzl.vue";
// import Sqrsflx from "@/components/charts/sqrsflx.vue";
const emit = defineEmits(["ready"]);
const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  },
  checkedTexts: {
    type: Array,
    default: () => []
  }
});
const { params, checkedTexts } = toRefs(props);

const sqzlRef = ref();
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
const xqlqsRef = ref();

// const map = {
//   诉求人身份: "sqrsflx",
//   企业划型: "qyhx",
//   登记注册类型: "szscztlx",
//   行业: "hyfb",
//   纳税信用: "nsxy",
//   税费种: "sfzl",
//   办税阶段: "bsjd",
//   诉求提及办税渠道: "bsqd",
//   业务事项: "ywsx",
//   税费政策举措: "zcjc",
//   解决情况: "jjqk"
// };

const keyRefMap = {
  xqlqs: xqlqsRef,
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
  jjqk: jjqkRef,
  sqzl: sqzlRef
};

const readyKeys = ref([]);

const selectedChart = computed(() => {
  // let code = [];
  // checkedTexts.value.forEach((item) => {
  //   if (map[item.parentNameList[0]]) {
  //     code.push(map[item.parentNameList[0]]);
  //   }
  // });
  // return code.concat("xqlqs", "sqzl");
  //2025-08-22 只需要这两个图的数据了
  return ["xqlqs", "sqzl"];
});

const isShow = computed(() => {
  return (key) => {
    return selectedChart.value.includes(key);
  };
});

const chartParams = computed(() => {
  return {
    startTime: params.value.startTime,
    endTime: params.value.endTime,
    labels: params.value.labels,
    specificDescription: params.value.specificDescription,
    subKey: params.value.subKey
  };
});

const handleReady = (key) => {
  readyKeys.value.push(key);
};

const getData = async (includeImage = true) => {
  return new Promise(async (resolve, reject) => {
    let result = {};
    for (let t = 0; t < selectedChart.value.length; t++) {
      let key = selectedChart.value[t];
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

onMounted(() => {
  readyKeys.value = [];
});

watch(
  () => readyKeys.value,
  (val) => {
    if (val.length === selectedChart.value.length) {
      //偶现读取图表数据 报canvas的错
      nextTick(() => {
        emit("ready");
      });
    }
  },
  {
    deep: true
  }
);

defineExpose({
  getData
});
</script>

<style lang="scss" scoped>
.grid-item {
  //必须指定高度 否则  grid 不会出现滚动条
  width: 100%;
  height: 236px;
  //必须加 否则 子元素无法拿到固定宽  文本过长 会影响到item 也无所使用 省略号
  overflow: hidden;
}
</style>

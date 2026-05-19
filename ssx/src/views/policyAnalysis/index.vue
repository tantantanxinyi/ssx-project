<template>
  <app-container
    use-blockage-analysisMenu
    use-back
    back-home
    :title="['深度挖掘', '政策专题（一策式）']"
  >
    <template #left></template>
    <template #right></template>
    <div class="main-content">
      <SearchForm
        v-show="active === 0"
        :tags="tags1"
        :tag="tag1"
        ref="searchRef1"
        @change="(params) => handleChange(0, params)"
        @change:keyword="handleChangeKeyword"
      />
      <SearchForm
        v-show="active === 1"
        :tags="tags2"
        :tag="tag2"
        ref="searchRef2"
        @change="(params) => handleChange(1, params)"
        @change:keyword="handleChangeKeyword"
      />
      <SearchForm
        v-show="active === 2"
        :tags="tags1"
        :tag="tag1"
        ref="searchRef3"
        :use-sort="false"
        @change="(params) => setParams3(params)"
        @change:keyword="handleChangeKeyword"
      />
      <div class="tabs-wrap">
        <app-tabs v-model="active">
          <app-tab-pane label="按文件查看" :name="0">
            <List
              :request-params="params1"
              :request-fn="searchAwj"
              :key-words="params1.subKey"
              :type="0"
              ref="listRef1"
              @click="(item) => goUrl(item, 0)"
              v-if="params1.labels && params1.labels.length"
            />
          </app-tab-pane>
          <app-tab-pane label="按举措查看" :name="1">
            <List
              :request-params="params2"
              :key-words="params2.subKey"
              :request-fn="searchAjc"
              :type="1"
              ref="listRef2"
              @click="(item) => goUrl(item, 1)"
              v-if="params2.labels && params2.labels.length"
          /></app-tab-pane>
          <app-tab-pane label="按税种查看" :name="2">
            <div class="tax-type" ref="taxTypeRef">
              <div
                v-for="item in searchTaxTypeList"
                :key="item.id"
                class="tax-type-item"
                :class="{ disabled: !usableTaxType.includes(item.id) }"
                @click="getTaxTypeDetail(item)"
              >
                <div class="tax-type-icon">
                  <i class="iconfont2" :class="iconClass[item.id]"></i>
                </div>
                <div class="tax-type-text">
                  <span v-html="highlighted(item.value, seachKeyword)"></span>
                </div>
              </div>
            </div>
            <app-empty v-if="!searchTaxTypeList.length" />
          </app-tab-pane>
        </app-tabs>
      </div>
    </div>
  </app-container>
</template>

<script setup>
import { onMounted, ref, watch, computed, onActivated, nextTick } from "vue";
import SearchForm from "./searchForm.vue";
import List from "../components/list.vue";
import { searchAwj, searchAjc } from "@/api/zcfx";
import { useRouter } from "vue-router";
import { aesEncrypt } from "@/utils/safety";
import { useStore } from "vuex";
import { saveTracking, moduleList } from "@/utils";
import { useLongParams } from "@/hooks/useLongParams";
import { highlighted } from "@/utils";
import { onBeforeRouteLeave } from "vue-router";

defineOptions({
  name: "PolicyAnalysis"
});
const router = useRouter();
const active = ref(-1);
const params1 = ref({});
const params2 = ref({});
const params3 = ref({});
const searchRef1 = ref();
const searchRef2 = ref();
const searchRef3 = ref();
const store = useStore();
//当前只有印花税可用
const usableTaxType = [226, 237, 233, 238, 239, 234, 229];
const iconClass = {
  222: "icon-grsds",
  223: "icon-zzs",
  224: "icon-shbxf",
  225: "icon-qysds",
  226: "icon-yhs",
  227: "icon-fssr",
  228: "icon-fcs",
  229: "icon-gdzys",
  230: "icon-qs",
  231: "icon-tdzzs",
  232: "icon-cztdsys",
  233: "icon-clgzs",
  234: "icon-ccs",
  235: "icon-cswhjss",
  236: "icon-hjbhs",
  237: "icon-xfs",
  238: "icon-yys",
  239: "icon-zys"
};
const seachKeyword = ref("");
const listRef1 = ref();
const listRef2 = ref();
const scrollPositions = ref({ 0: 0, 1: 0, 2: 0 });
const taxTypeRef = ref();
const restoreScroll = (tab) => {
  const top = scrollPositions.value[tab];
  if (!top) return;
  if (tab === 0) {
    listRef1.value?.setScrollTop(top);
  } else if (tab === 1) {
    listRef2.value?.setScrollTop(top);
  } else if (tab === 2) {
    nextTick(() => {
      if (taxTypeRef.value) {
        taxTypeRef.value.scrollTop = top;
      }
    });
  }
};

const saveCurrentScroll = () => {
  const activeTab = active.value;
  if (activeTab === 0) {
    scrollPositions.value[0] = listRef1.value?.getScrollTop() || 0;
  } else if (activeTab === 1) {
    scrollPositions.value[1] = listRef2.value?.getScrollTop() || 0;
  } else if (activeTab === 2) {
    scrollPositions.value[2] = taxTypeRef.value?.scrollTop || 0;
  }
};

onBeforeRouteLeave(() => {
  saveCurrentScroll();
});

onActivated(() => {
  restoreScroll(active.value);
});

const tags1 = [
  {
    key: "filePublishTime",
    title: "发布时间"
  },
  {
    key: "sql",
    title: "诉求量"
  }
  // {
  //   key: "bhl",
  //   title: "环比"
  // },
  // {
  //   key: "jjl",
  //   title: "解决率"
  // }
];

const tags2 = [
  {
    key: "sql",
    title: "诉求量"
  }
  // {
  //   key: "bhl",
  //   title: "环比"
  // },
  // {
  //   key: "jjl",
  //   title: "解决率"
  // }
];

const tag1 = ref({
  key: "filePublishTime",
  type: "desc"
});

const tag2 = ref({
  key: "sql",
  type: "desc"
});

const taxTypeList = (() => {
  const labelTreeData = store.state.labelTree.data;
  // 检查 store.state.labelTree.data 是否存在
  if (!labelTreeData) {
    return [];
  }
  // 使用 find 方法查找 id 为 18 的元素
  const targetItem = labelTreeData.find((item) => item.id === 18);
  // 如果找到目标元素，返回其 children 属性，否则返回空数组
  const children = targetItem?.children || [];
  const res = [];
  usableTaxType.forEach((id) => {
    const item = children.find((item) => item.id === id);
    res.push(item);
  });
  const other = children.filter((item) => !usableTaxType.includes(item.id));
  return [...res, ...other];
})();

const searchTaxTypeList = computed(() => {
  return taxTypeList.filter((item) => {
    return item.value.toLowerCase().includes(seachKeyword.value.toLowerCase());
  });
});

const handleChangeKeyword = (value) => {
  seachKeyword.value = value;
};

const handleChange = (key, params) => {
  if (key === 0) {
    params1.value = params;
  } else if (key === 1) {
    params2.value = params;
  }
};

const setParams3 = (params) => {
  params3.value = {
    startTime: params.startTime,
    endTime: params.endTime,
    labels: params.labels,
    parentCode: params.parentCode,
    parentName: params.parentName,
    subKey: params.subKey
  };
};

const configAesParams = (item, params, name) => {
  let param = {
    measuresName: item.measure2List ? item.measure2List : [],
    startTime: params.startTime,
    endTime: params.endTime,
    labels: params.labels,
    filePublishTime: item.publishTime,
    parentCode: params.parentCode,
    parentName: params.parentName,
    id: item.id,
    mainTitle: item.title,
    fileContent: item.content
  };
  if (name === "PolicyDetails") {
    param.fileList = item.fileList;
  }
  if (name === "FileDetails") {
    param.fileUrl = item.fileUrl;
  }
  return aesEncrypt(JSON.stringify(param));
};

const goUrl = (item, type) => {
  const params = type === 0 ? params1.value : params2.value;
  const name = type === 0 ? "FileDetails" : "PolicyDetails";
  //参数太大，用localStorage存储
  const aesParams = configAesParams(item, params, name);
  router.push({
    name,
    query: {
      //queryParams,
      queryUuid: useLongParams().save(aesParams)
    }
  });
};

const getTaxTypeDetail = (item) => {
  const { id, value } = item;
  const disabled = !usableTaxType.includes(id);
  if (disabled) {
    return;
  }
  const { subKey, ...otherParams } = params3.value;
  const params = Object.assign(
    {},
    {
      taxTypeCode: id,
      taxType: value
    },
    otherParams
  );
  saveTracking(moduleList.srfx.zczt.asz[value]);
  router.push({
    name: "TaxTypeDetails",
    query: {
      queryParams: aesEncrypt(JSON.stringify(params))
    }
  });
};

const requestedMap = ref({});

onMounted(() => {
  active.value = 0;
  params1.value = searchRef1.value.getParams();
  params2.value = searchRef2.value.getParams();
  setParams3(searchRef3.value.getParams());
});

watch(
  () => active.value,
  () => {
    if (active.value === 0) {
      if (params1.value.subKey !== seachKeyword.value) {
        searchRef1.value.handleChangeKeyword(seachKeyword.value);
      }
    } else if (active.value === 1) {
      if (params2.value.subKey !== seachKeyword.value) {
        searchRef2.value.handleChangeKeyword(seachKeyword.value);
      }
    } else {
      if (params3.value.subKey !== seachKeyword.value) {
        searchRef3.value.handleChangeKeyword(seachKeyword.value);
      }
    }
    if (!requestedMap.value[active.value]) {
      requestedMap.value[active.value] = true;
      if (active.value === 0) {
        saveTracking(moduleList.srfx.zczt.awj);
      } else if (active.value === 1) {
        saveTracking(moduleList.srfx.zczt.ajc);
      }
    }
  }
);
</script>

<style lang="scss" scoped>
.main-content {
  display: flex;
  flex-direction: column;
  height: 100%;

  .tabs-wrap {
    height: calc(100% - 80px);
    flex: 1;
    background-color: #fff;
    border-radius: 10px;
    padding: 15px 20px 20px 20px;
  }
}

.tax-type {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding: 20px;
  overflow-y: auto;
  max-height: 100%;
  &-item {
    width: calc(25% - 8px);
    height: 120px;
    background-color: #f3f6f9;
    color: #fff;
    transition: all 0.2s;
    cursor: pointer;
    border-radius: 8px;
    padding: 19px 0;
    .tax-type-icon {
      width: 48px;
      height: 48px;
      line-height: 48px;
      margin: 0 auto;
      border-radius: 50%;
      color: rgb(51, 116, 235);
      background-color: #fff;
      margin-bottom: 10px;
      text-align: center;
      .iconfont2 {
        font-size: 28px;
      }
    }
    .tax-type-text {
      line-height: 24px;
      font-size: 18px;
      color: #1b2337;
      text-align: center;
    }
    &:not(.disabled):hover {
      background-color: #d8e6ff;
      .iconfont2 {
        color: rgb(51, 116, 235);
      }
    }
    &.disabled {
      cursor: not-allowed;
      opacity: 0.8;
      .tax-type-icon {
        color: #b8bbc4;
      }
    }
  }
}
</style>

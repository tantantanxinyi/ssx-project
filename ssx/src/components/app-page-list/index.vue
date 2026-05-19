<template>
  <div class="app-page-list-wrap">
    <div class="app-list">
      <!---只有第一次加载时显示loading 或者后续改成浮层--->
      <app-loading v-if="isLoading" height="100%" />
      <slot name="header" v-if="$slots.header"></slot>
      <div
        class="app-list-scroll"
        :class="cls"
        v-if="list.length"
        ref="listRef"
      >
        <template v-for="(item, index) in list">
          <slot v-bind="item" :index="index"></slot>
        </template>
      </div>
      <app-empty v-else-if="!isLoading && !list.length" :text="text" />
    </div>
    <div class="app-page" v-if="list.length && usePage">
      <div class="app-page__scroll">
        <el-pagination
          :current-page="pageInfo.pageNum"
          :page-size="pageInfo.pageSize"
          :total="total"
          :layout="layout"
          :pager-count="5"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        ></el-pagination>
      </div>
    </div>
  </div>
</template>

<script setup>
import axios from "axios";
import { onMounted, ref, watch, toRefs, computed } from "vue";
//import { ElLoading } from "element-plus";
const emit = defineEmits(["requested", "page-change", "ready", "unready"]);
const props = defineProps({
  requestFn: {
    type: Function,
    required: true
  },
  requestParams: {
    type: Object,
    default: () => {}
  },
  usePage: {
    type: Boolean,
    default: true
  },
  immediate: {
    type: Boolean,
    default: true
  },
  layout: {
    type: String,
    default: "total, sizes, prev, pager, next, jumper"
  },
  useScrollbar: {
    type: Boolean,
    default: false
  },
  text: {
    type: String,
    default: "暂无数据"
  }
});

const { requestFn, requestParams, immediate } = toRefs(props);
const isLoading = ref(false);
const isError = ref(false);
const list = ref([]);
const listRef = ref();

const pageInfo = {
  pageNum: 1,
  pageSize: 10
};

const total = ref(0);
//let loadingInstance;

const cls = computed(() => {
  return props.useScrollbar ? "use-scrollbar" : "";
});

const handleSizeChange = (val) => {
  pageInfo.pageNum = 1;
  pageInfo.pageSize = val;
  pageChange();
  fetchData();
};

const handleCurrentChange = (val) => {
  pageInfo.pageNum = val;
  pageChange();
  fetchData();
};

const pageChange = () => {
  emit("page-change", pageInfo);
};

// const setLoading = () => {
//   loadingInstance = ElLoading.service({
//     lock: true,
//     text: "Loading",
//     background: "rgba(255, 255, 255, 0.7)"
//   });
// };

// const closeLoading = () => {
//   loadingInstance && loadingInstance.close();
// };

const fetchData = () => {
  if (listRef.value) {
    listRef.value.scrollTop = 0; //滚动到顶部 避免滚动条显示不
  }
  isLoading.value = true;
  let params = requestParams.value;
  if (props.usePage) {
    params = Object.assign({}, pageInfo, requestParams.value);
  }
  requestFn
    .value(params)
    .then((res) => {
      if (res.code === 0) {
        isLoading.value = false;
        if (props.usePage) {
          const { data, totalCount } = res.data;
          list.value = data || [];
          total.value = totalCount;
        } else {
          list.value = res.data || [];
          total.value = list.value.length;
        }
      } else {
        isLoading.value = false;
        list.value = [];
        total.value = 0;
      }
      emit("requested", {
        data: list.value,
        total: total.value,
        pageNum: pageInfo.pageNum,
        pageSize: pageInfo.pageSize
      });
      emit("ready");
    })
    .catch((e) => {
      //如果是重复请求 需要保留loading 给下次请求使用
      if (!axios.isCancel(e)) {
        isLoading.value = false;
      }
      list.value = [];
      total.value = 0;
      isError.value = true;
    });
};

const resetPageInfo = () => {
  pageInfo.pageNum = 1;
  pageInfo.pageSize = 10;
  total.value = 0;
  list.value = [];
};

const refresh = () => {
  //重置页码信息 重新请求
  resetPageInfo();
  fetchData();
};

onMounted(() => {
  if (immediate.value) {
    fetchData();
  }
});

watch(
  () => requestParams.value,
  () => {
    refresh();
    emit("unready");
  },
  {
    deep: true
  }
);

// watch(
//   () => isLoading.value,
//   (val) => {
//     if (val) {
//       setLoading();
//     } else {
//       closeLoading();
//     }
//   }
// );

defineExpose({
  fetchData,
  refresh
});
</script>

<style lang="scss" scoped>
.app-page-list-wrap {
  width: 100%;
  height: 100%;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  .app-list {
    flex: 1;
    overflow: hidden;
    .app-list-scroll {
      height: 100%;
      overflow-y: auto;
      overflow-x: hidden;
    }
  }

  .app-page {
    height: 46px;
    flex-shrink: 0;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    width: 100%;
    box-sizing: border-box;
    padding: 0 15px;

    &__scroll {
      display: inline-block;
      max-width: 100%;
      vertical-align: middle;
      overflow-x: auto !important;
      overflow-y: hidden !important;
    }
  }
}

:deep(.el-pagination) {
  white-space: nowrap !important;
  flex-shrink: 0 !important;
  margin: 0 !important;
  padding: 4px 0 !important;
  width: auto !important;
}

:deep(.el-pagination > *) {
  flex-shrink: 0 !important;
  white-space: nowrap !important;
}
</style>

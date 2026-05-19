<template>
  <div class="blockage">
    <app-page-list
      ref="appPageListRef"
      :useScrollbar="useScrollbar"
      :request-fn="pageListApi"
      :request-params="params"
      :text="text"
      @requested="handleRequest"
      @page-change="handlePageChange"
    >
      <template v-slot="item">
        <div class="blockage-list" @click="handleClick(item)" :class="cls">
          <div
            class="blockage-list-core"
            :class="{ 'block-shadow': useShadow }"
          >
            <div class="blockage-list-left">
              <div class="blockage-list-title" :title="item.title">
                <span v-html="highlighted(item.title, params.subKey)"></span>
              </div>
              <div class="blockage-list-small-title" :title="item.subTitle">
                {{ item.subTitle }}
              </div>
              <div class="blockage-list-minimum-title">
                <p class="blockage-list-minimum-title-item">
                  开始时间：{{ item.startDate }}
                </p>
                <p class="blockage-list-minimum-title-item">
                  持续时长：{{ item.durationDay }}天
                </p>
                <p class="blockage-list-minimum-title-item">
                  影响范围：{{ item.effectScope }}
                </p>
              </div>
              <div class="blockage-list-content">
                <div class="blockage-list-question">
                  <img
                    class="blockage-list-img"
                    src="@/assets/images/questionMark.png"
                  />
                  <span>引发诉求问题：</span>
                </div>
                <div class="blockage-list-answer">
                  <p v-for="(items, idx) in item.questionList" :key="idx">
                    {{ idx + 1 + "." + items.title }}
                  </p>
                </div>
              </div>
              <app-analysis-btns
                :data="item"
                key1="count"
                key2="countRingValue"
                key3="solveRatio"
                align="left"
              />
            </div>
            <div class="blockage-list-right" v-if="theme === 0">
              <span
                class="blockage-details-button"
                @click="handleDetails(item)"
              >
                查看详情
              </span>
            </div>
          </div>
        </div>
      </template>
    </app-page-list>
  </div>
</template>

<script setup>
import { pageListApi } from "@/api/ydsj";
import { highlighted } from "@/utils";
import { toRefs, ref, watch, computed, nextTick } from "vue";
import { useRouter } from "vue-router";
import { aesEncrypt } from "@/utils/safety.js";
import { useChannelChange } from "@/hooks/useChannelChange";
const router = useRouter();
const emit = defineEmits(["requested", "ready", "unready"]);
const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  },
  //查看详情时用到
  parentParams: {
    type: Object,
    default: () => {}
  },
  theme: {
    type: Number,
    default: 0
  },
  useShadow: {
    type: Boolean,
    default: true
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
const { params, parentParams } = toRefs(props);
const checkedMap = ref({});
const checkedDataMap = ref({});
const appPageListRef = ref();

const handleRequest = (data) => {
  emit("requested", data);
  //设置全选
  setAllChecked(data.data);
  emit("ready");
};

const setAllChecked = (data) => {
  nextTick(() => {
    checkedMap.value = {};
    checkedDataMap.value = {};
    if (props.theme !== 1) {
      return;
    }
    data.forEach((item) => {
      checkedMap.value[item.id] = true;
      checkedDataMap.value[item.id] = item;
    });
  });
};

const cls = computed(() => {
  let base = [];
  if (props.theme) {
    base.push(`blockage-list-${props.theme}`);
  }
  return base;
});

const handlePageChange = () => {
  checkedMap.value = {};
  checkedDataMap.value = {};
};

const handleClick = (item) => {
  const id = item.id;
  let isChecked = checkedMap.value[id];
  if (!isChecked) {
    checkedMap.value[id] = true;
    checkedDataMap.value[id] = item;
  } else {
    checkedMap.value[id] = false;
    delete checkedDataMap.value[id];
  }
};

const getCheckedEventIds = () => {
  let res = [];
  for (let id in checkedMap.value) {
    let isChecked = checkedMap.value[id];
    if (isChecked) {
      res.push(id);
    }
  }
  return res;
};

const getCheckedDatas = () => {
  return Object.values(checkedDataMap.value);
};

const handleDetails = (item) => {
  let param = Object.assign({}, params.value, {
    emergencyId: item.id
  });

  const p = aesEncrypt(JSON.stringify(param));
  const d = aesEncrypt(
    JSON.stringify({
      subTitle: item.subTitle,
      title: item.title,
      startDate: item.startDate,
      durationDay: item.durationDay,
      effectScope: item.effectScope,
      questionList: item.questionList,
      dataOverview: {
        sql: item.count,
        bhl: item.countRingValue,
        jjl: item.solveRatio
      },
      allArea: params.value.allArea
    })
  );
  //const parent = aesEncrypt(JSON.stringify(parentParams.value));
  router.push({
    name: "EmergencyDetail",
    query: {
      queryData: p,
      data: d
      //parent: parent
    }
  });
};

watch(
  () => props.params,
  () => {
    checkedMap.value = {};
    checkedDataMap.value = {};
    emit("unready");
  },
  {
    deep: true
  }
);

useChannelChange(() => {
  appPageListRef.value?.refresh();
});

defineExpose({
  getCheckedEventIds,
  getCheckedDatas
});
</script>
<style scoped>
@import "@/assets/style/blockage.css";
</style>
<style lang="scss" scoped>
.blockage-list-checkbox {
  width: 34px;
  height: 24px;
  padding-right: 10px;
  :deep(.el-checkbox),
  :deep(.el-checkbox__inner) {
    --el-checkbox-input-width: 24px;
    --el-checkbox-input-height: 24px;
  }
  :deep(.el-checkbox__inner::after) {
    width: 6px;
    height: 12px;
    top: 2px;
    left: 9px;
    transform: rotate(45deg) scaleY(1);
  }
  :deep(.el-checkbox__input.is-checked .el-checkbox__inner) {
    background-color: #3374eb;
    color: #fff;
    border: none;
    &::after {
      border-color: #fff;
      cursor: auto;
    }
  }
}
</style>

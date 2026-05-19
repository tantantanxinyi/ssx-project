<template>
  <div class="entry-list" :class="cls">
    <div class="entry-content">
      <!-- theme = 0  不可以取消 1 可以取消 -->

      <app-page-list
        ref="appPageListRef"
        :useScrollbar="useScrollbar"
        :immediate="immediate"
        :request-fn="theme === 0 ? newPageData : pageData2"
        :request-params="params"
        @requested="handleRequested"
        :text="text"
      >
        <template #header>
          <div
            class="flex justify-between mb-2"
            v-if="theme === 0 && sourceChannel"
          >
            <div class="entry-source-channel text-primary">
              <i :class="`icon_${sourceChannel.id}`"></i>
              <span v-if="sourceChannel.id">{{ sourceChannel.name }}</span>
            </div>
            <el-button
              size="small"
              type="primary"
              plain
              :icon="Download"
              @click="handleDown"
              :disabled="
                total < 1 || !hasMenuPerm(moduleList.ksfx.rdbz.download)
              "
              >下载</el-button
            >
          </div>
        </template>

        <template v-slot="item">
          <div class="hot-item" @click="handleClick(item)">
            <div class="hot-item-checkbox" v-if="theme === 1">
              <el-checkbox
                :key="item.hotId"
                v-model="checkedMap[item.hotId]"
                @click.stop.prevent="handleClick(item)"
              />
            </div>
            <div class="hot-item-content">
              <div class="hot-title">
                <div
                  class="hot-title-left ellipsis"
                  :title="item.hotQuestion"
                  @click.stop="toProblemAnalysis(item)"
                >
                  <span
                    v-if="theme === 0"
                    class="correlation"
                    :class="getClass(item.correlation)"
                    >【{{ item.correlation }}】</span
                  ><span v-html="highlighted(item.hotQuestion, keyword)"></span>
                </div>
                <span class="hot-title-right">
                  <img
                    v-if="item.isZswh !== 1"
                    src="@/assets/images/queryTitle.png"
                    @click.stop="toDetail(item)"
                  />
                  <img v-else src="@/assets/images/queryTitle2.png" />
                </span>
              </div>
              <div class="hot-content">
                <div class="hot-reply ellipsis">
                  <div
                    class="html ellipsis"
                    v-html="replaceText(item.hotReply, '答复：', keyword)"
                    :title="replaceText(item.hotReply, '答复：')"
                  ></div>
                </div>
                <div class="hot-cause ellipsis">
                  <div
                    class="html ellipsis"
                    v-html="replaceText(item.hotCommonCause, '原因：', keyword)"
                    :title="replaceText(item.hotCommonCause, '原因：')"
                  ></div>
                </div>
                <div class="hot-info">
                  <ul class="hot-tags">
                    <li
                      v-for="(item, index) in preNodes"
                      :key="index"
                      :title="item"
                    >
                      {{ item }}
                    </li>
                    <li v-if="tags.length > max" class="more">
                      <el-tooltip
                        placement="bottom"
                        effect="light"
                        popper-class="more-tooltip"
                      >
                        <template #content>
                          <span
                            v-for="(i, n) in moreNodes"
                            :key="n"
                            class="tooltip-item"
                          >
                            {{ i }}
                          </span>
                        </template>
                        <div>更多...</div>
                      </el-tooltip>
                    </li>
                  </ul>
                  <app-analysis-btns
                    :data="item"
                    key1="count"
                    :show-key2="theme !== 0"
                    :show-key3="theme !== 0"
                  />
                </div>
              </div>
            </div>
          </div>
        </template>
      </app-page-list>
    </div>
    <DetailDialog
      v-model="visible"
      title="详情"
      width="1000px"
      :detail-info="detailInfo"
      destroy-on-close
      @submit="handleDetailSubmit"
      @cancle="visible = false"
    />
  </div>
</template>

<script setup>
import {
  newPageData,
  pageData2,
  detail,
  downloadPageListApi
} from "@/api/wtfx";
import { Download } from "@element-plus/icons-vue";
import { highlighted, moduleList } from "@/utils";
import { computed, toRefs, ref, watch, nextTick } from "vue";
import { sourceChannelList, codeDemandSourceChannel } from "@/utils/common";
import { aesEncrypt } from "@/utils/safety.js";
import { useRouter } from "vue-router";
import DetailDialog from "./detailDialog.vue";
import { useLongParams } from "@/hooks/useLongParams";
import { hasMenuPerm } from "@/utils/perm";

const router = useRouter();
const emit = defineEmits(["requested", "detail", "ready", "unready"]);
const props = defineProps({
  keyword: {
    type: [String, Array],
    default: ""
  },
  params: {
    type: Object,
    default: () => {}
  },
  tags: {
    type: Array,
    default: () => []
  },
  showDetail: {
    type: Boolean,
    default: true
  },
  queryData: {
    type: Object,
    default: () => {}
  },
  theme: {
    type: Number,
    default: 0
  },
  immediate: {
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
  },
  specificDescription: {
    type: String,
    default: ""
  }
});

const { tags, showDetail, queryData, keyword, params } = toRefs(props);
const appPageListRef = ref();
const visible = ref(false);
const detailInfo = ref({});
const max = 5;
const total = ref(0);
const checkedMap = ref({});
const checkedDataMap = ref({});
const isFirst = ref(true);

const cls = computed(() => {
  let base = [];
  if (props.theme) {
    base.push(`list-theme-${props.theme}`);
  }
  return base;
});

const getClass = (level) => {
  const map = {
    强相关: "primary",
    中度相关: "warning",
    中相关: "warning",
    弱相关: "error"
  };
  return map[level] || "primary";
};

const preNodes = computed(() => {
  return tags.value.slice(0, max);
});
const moreNodes = computed(() => {
  return tags.value.slice(max);
});

//从参数中获取当前的 来源
const sourceChannel = computed(() => {
  let sourceChannelText = sourceChannelList[0].name;
  const { labels } = params.value;
  if (!labels) {
    return;
  }
  let res = labels.find((item) => {
    return (
      item.code && item.code.toString() === codeDemandSourceChannel.toString()
    );
  });
  if (res) {
    sourceChannelText = res.value;
    let target = sourceChannelList.find((item) => {
      return item.name === sourceChannelText;
    });
    if (target) {
      return target;
    }
  }
  return sourceChannelList[0];
});

const handleDown = () => {
  downloadPageListApi("热点捕捉-" + sourceChannel.value.name, params.value);
};

const replaceText = (text, insertStr, keyword) => {
  let content = insertStr + text;
  if (typeof keyword !== "undefined") {
    content = content.replace(/(\\n|\n)/g, " ");
  } else {
    content = content.replace(/\\n/g, "\n");
  }
  return highlighted(content, keyword);
};

const handleRequested = (data) => {
  emit("requested", data);
  emit("ready");
  total.value = data.total;
  if (data.pageNum === 1 && isFirst.value) {
    //默认全选第一页
    setAllChecked(data.data);
    isFirst.value = false;
  }
};

const setAllChecked = (data) => {
  nextTick(() => {
    if (props.theme !== 1) {
      return;
    }
    checkedMap.value = {};
    checkedDataMap.value = {};
    data.forEach((item) => {
      checkedMap.value[item.hotId] = true;
      checkedDataMap.value[item.hotId] = item;
    });
  });
};

const toProblemAnalysis = (data) => {
  if (props.theme !== 0) {
    emit("detail", data);
    return;
  }
  if (showDetail.value) {
    const p = aesEncrypt(JSON.stringify(queryData.value));
    const d = aesEncrypt(
      JSON.stringify({
        hotId: data.hotId,
        count: data.count,
        bhl: data.countRate,
        jjl: data.solve,
        jjlRate: data.solveRate,
        personCount: data.person,
        personRate: data.personRate,
        name: data.hotQuestion,
        region: data.region,
        isZswh: data.isZswh,
        specificDescription: props.specificDescription
      })
    );
    router.push({
      name: "ProblemAnalysis",
      query: {
        hotId: data.hotId,
        keyword: keyword.value,
        //queryData: p,
        queryUuid: useLongParams().save(p),
        data: d
      }
    });
  }
};

const toDetail = (item) => {
  // if (props.theme !== 0) {
  //   return;
  // }
  detail(item.hotId).then((res) => {
    detailInfo.value = res.data;
    visible.value = true;
  });
};

const handleDetailSubmit = () => {
  //不太理解为啥要重新调一次 感觉不需要  只是查看详情 并没有修改 列表的数据
  //appPageListRef.value.fetchData();
  visible.value = false;
};

const handleClick = (item) => {
  const hotId = item.hotId;
  let isChecked = checkedMap.value[hotId];
  if (!isChecked) {
    checkedMap.value[hotId] = true;
    checkedDataMap.value[hotId] = item;
  } else {
    checkedMap.value[hotId] = false;
    delete checkedDataMap.value[hotId];
  }
};

const getCheckedDatas = () => {
  return Object.values(checkedDataMap.value);
};

//参数改变 会重新请求  列表各个数据的hotId会变 需要把已选中的数据清空
watch(
  () => params.value,
  () => {
    checkedMap.value = {};
    checkedDataMap.value = {};
    isFirst.value = true;
    emit("unready");
  },
  {
    deep: true
  }
);

defineExpose({
  getCheckedDatas,
  ref: appPageListRef
});
</script>

<style lang="scss" scoped>
.entry-list {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  .entry-source-channel {
    height: 100%;
    display: flex;
    align-items: center;
  }
  .entry-content {
    flex: 1;
    overflow: hidden;
    .hot-title {
      padding-bottom: 10px;
      display: flex;
      align-items: center;
      &-left {
        cursor: pointer;
        font-size: 18px;
        color: #1b2337;
        font-weight: bold;
      }
      &-right {
        margin-left: 15px;
        cursor: pointer;
        img {
          //图片有点歪  下面多了点留白
          width: 30px;
          vertical-align: -4px;
        }
      }
    }

    .hot-item {
      margin-bottom: 20px;
      cursor: pointer;
      &:last-child {
        margin-bottom: 10px;
      }
    }

    .hot-content {
      overflow: hidden;
      padding: 25px;
      background-color: #fff;
      border-radius: 10px;
      font-size: 15px;
    }
    .hot-reply,
    .hot-cause {
      line-height: 30px;
      height: 30px;
      margin-bottom: 10px;
      .html {
        white-space: nowrap;
      }
    }

    .hot-info {
      margin-top: 15px;
      display: flex;
      .hot-tags {
        flex: 1;
        display: flex;
        flex-wrap: wrap;
        li {
          color: #3374eb;
          height: 32px;
          border: 1px solid #3374eb;
          border-radius: 15px;
          list-style-type: none;
          padding-left: 0;
          line-height: 30px;
          margin: 4px 10px 4px 0;
          padding: 0 8px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          display: inline-block;
          max-width: 180px;
          font-size: 15px;
        }
      }
    }
  }

  &.list-theme-1 {
    .hot-item {
      display: flex;
      margin: 20px 10px;
      box-shadow: rgba(32, 29, 94, 0.1) 0px 3px 10px 0px;
      padding: 20px;
      border-radius: 5px;
      .hot-item-content {
        flex: 1;
        overflow: hidden;
      }
      .hot-content {
        padding: 0;
      }
      &-checkbox {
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
    }
  }
}

.tooltip-item {
  display: inline-block;
  color: #3374eb;
  border: 1px solid #3374eb;
  border-radius: 15px;
  line-height: 30px;
  margin: 10px 20px 10px 0;
  padding: 0 8px 2px 8px;
  font-size: 15px;
}

.correlation {
  &.primary {
    color: #3374eb;
  }
  &.warning {
    color: #f9bf10;
  }
  &.error {
    color: #f00;
  }
}
</style>

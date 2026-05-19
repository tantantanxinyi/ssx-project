<template>
  <app-panel
    title="堵点分析"
    class="ddfx-charts"
    ref="panelRef"
    :empty="!data.length"
    :loading="loading"
  >
    <div class="ddfx-charts-content">
      <div class="ddfx-charts-content-item left">
        <div class="blockage block">
          <p class="bold title">堵点描述</p>
          <ul>
            <li
              v-for="(item, index) in data"
              :key="item"
              :class="index == activeKey ? 'selected' : ''"
              @click="onClick(index)"
            >
              <span :title="item.plugName">
                {{ item.plugName }}
              </span>
            </li>
          </ul>
        </div>
        <div class="validating block">
          <SqlqsChart
            :params="params2"
            title=""
            :use-bg="false"
            :useDateChange="false"
            :grid="{ bottom: '25%' }"
            v-if="shouldRequest"
          />
          <app-empty v-else text="当前堵点暂无后续数据" />
        </div>
      </div>
      <div class="ddfx-charts-content-item center">
        <img src="@/assets/images/appBlockageAnalysis-bg.png" />
      </div>
      <div class="ddfx-charts-content-item right">
        <div class="overview block">
          <p class="bold title">
            信息概览-{{ name }}
            <el-icon
              class="icon"
              v-show="name === 'AI概况'"
              @click="onDetailsDialog('xygl')"
            >
              <QuestionFilled />
            </el-icon>
          </p>
          <el-carousel
            autoplay
            class="carousel-wrap"
            :interval="5000"
            arrow="always"
            @change="onChangeCarousel"
          >
            <el-carousel-item v-for="(item, key) in carouselInfo" :key="key">
              <p v-if="stringField.includes(key)" class="title">
                {{ item.content }}
              </p>
              <template v-else>
                <ul v-if="item.content.length">
                  <li v-for="i in item.content" :key="i">
                    <span :title="i.name" class="ellipsis">
                      {{ i.name }}
                    </span>
                    <span>{{ i.ratio }}</span>
                  </li>
                </ul>
              </template>
            </el-carousel-item>
          </el-carousel>
        </div>
        <div class="reports block">
          <p class="bold title">
            应对建议
            <el-icon class="icon" @click="onDetailsDialog('ydjy')">
              <QuestionFilled />
            </el-icon>
          </p>
          <div class="reports-content">
            {{ data[activeKey]?.copeSuggestion || "" }}
          </div>
        </div>
      </div>
    </div>
    <OpinionDialog
      v-model="visible"
      :detailInfo="detailInfo"
      :title="detailTitle"
    />
  </app-panel>
</template>
<script setup>
import { onMounted, toRefs, ref, computed } from "vue";
import { getAnalysisApi } from "@/api/ddfx";
import OpinionDialog from "./opinionDialog.vue";
import SqlqsChart from "./sqlqsChart.vue";
import moment from "moment";
const emit = defineEmits(["getData"]);
const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  },
  title: {
    type: Object,
    default: () => {}
  },
  stringField: {
    type: Array,
    default: () => ["aiOverview"]
  }
});

const { params, title } = toRefs(props);
const data = ref([]);
const panelRef = ref();
const activeKey = ref(0);
const detailInfo = ref("");
const detailTitle = ref("AI概览");
const visible = ref(false);
const name = ref("AI概况");
const baseInfoMap = ref({
  aiOverview: {
    title: "AI概况",
    content: ""
  },
  handleTaxStage: {
    title: "办税阶段",
    content: []
  },
  appealType: {
    title: "诉求类型",
    content: []
  },
  businessScenario: {
    title: "业务场景",
    content: []
  },
  businessItem: {
    title: "业务事项",
    content: []
  },
  taxPolicyMeasure: {
    title: "税费政策举措",
    content: []
  }
});

const loading = ref(false);

const shouldRequest = computed(() => {
  return moment(params.value.endTime)
    .endOf("day")
    .isBefore(moment(new Date()).endOf("day"));
});

const isFullMonth = (startTime, endTime) => {
  //startTime和endTime是否是同月的第一天和最后一天
  return (
    moment(startTime).date() === 1 &&
    moment(startTime).month() === moment(endTime).month() &&
    moment(endTime).date() === moment(endTime).endOf("month").date()
  );
};

const params2 = computed(() => {
  const { startTime, endTime } = params.value;
  const isFull = isFullMonth(startTime, endTime);
  if (!isFull) {
    const newStartTime = moment(endTime).add(1, "day").format("YYYY-MM-DD");
    const diff = moment(endTime).diff(moment(startTime), "day");
    const maxEndTime = moment(newStartTime).add(diff, "day");
    const currentTime = moment(new Date());
    const newEndTime = maxEndTime.isBefore(moment(currentTime))
      ? maxEndTime.format("YYYY-MM-DD")
      : currentTime.format("YYYY-MM-DD");
    return {
      ...params.value,
      startTime: newStartTime,
      endTime: newEndTime
    };
  } else {
    const newStartTime = moment(startTime).add(1, "month").format("YYYY-MM-DD");
    const newEndTime = moment(endTime)
      .add(1, "month")
      .endOf("month")
      .format("YYYY-MM-DD");
    return {
      ...params.value,
      startTime: newStartTime,
      endTime: newEndTime
    };
  }
});

const carouselInfo = computed(() => {
  if (data.value.length) {
    const d = data.value[activeKey.value];
    baseInfoMap.value.aiOverview.content = d.aiOverview;
    baseInfoMap.value.handleTaxStage.content = d.handleTaxStage;
    baseInfoMap.value.appealType.content = d.appealType;
    baseInfoMap.value.businessScenario.content = d.businessScenario;
    baseInfoMap.value.businessItem.content = d.businessItem;
    baseInfoMap.value.taxPolicyMeasure.content = d.taxPolicyMeasure;
  }
  return baseInfoMap.value;
});

const onChangeCarousel = (index) => {
  const key = Object.keys(baseInfoMap.value)[index];
  name.value = baseInfoMap.value[key].title;
};

const onClick = (index) => {
  activeKey.value = index;
};

const onDetailsDialog = (type) => {
  detailInfo.value = "";
  visible.value = true;
  if (type === "ydjy") {
    detailTitle.value = "应对建议";
    detailInfo.value = data.value[activeKey.value].copeSuggestion || "";
  } else {
    detailTitle.value = "AI概览";
    detailInfo.value = carouselInfo.value.aiOverview.content || "";
  }
};

onMounted(() => {
  loading.value = true;
  getAnalysisApi(params.value).then((res) => {
    // 按照原来的这种写法，只有一条数据，为啥上面还有循环？
    let result = res.data;
    result.aiOverview = title.value.subTitle;
    result.plugName = title.value.title;
    data.value = [result];
    loading.value = false;
    emit("getData", result);
  });
});
</script>

<style lang="scss" scoped>
.ddfx-charts {
  &-content {
    max-width: 1300px;
    margin: 0 auto;
    padding: 40px 20px;
    display: flex;
    &-item {
      flex: 1;
      overflow: hidden;
      &:nth-child(2) {
        flex: 0 0 394px;
      }
      .block {
        height: 240px;
      }
      .title {
        font-size: 18px;
        text-align: center;
        line-height: 32px;
        padding-top: 10px;
        font-weight: bold;
      }
      .icon {
        vertical-align: -2px;
      }
      .blockage {
        margin-bottom: 20px;
        background: rgba(47, 178, 111, 0.1);
        p {
          color: #2fb26f;
        }
        ul {
          height: 200px;
          padding: 0 10px;
          overflow: auto;
          li {
            color: #1b2337;
            line-height: 24px;
            font-size: 16px;
            cursor: pointer;
            overflow: hidden;
            padding: 6px 10px;
            &.selected {
              background: rgba(47, 178, 111, 0.58);
              border-radius: 5px;
              color: #fff;
            }
          }
        }
      }
      .validating {
        background: rgba(158, 190, 29, 0.1);
        // background: url("../../assets/images/tend-bg.png");
        // background-size: 100% 100%;
        overflow: hidden;
        height: 240px;
        :deep(.qs-warpper) {
          height: 240px;
        }
        :deep(.app-panel) {
          height: 240px;
        }
      }
      .overview {
        margin-bottom: 20px;
        padding: 0px 20px;
        background: rgba(77, 147, 251, 0.1);
        p {
          color: #4d93fb;
        }
        .carousel-wrap {
          height: 190px;
          p {
            font-weight: normal;
            text-align: left;
            font-size: 16px;
            line-height: 24px;
            padding-top: 0px;
          }
        }
        ul {
          li {
            color: #4d93fb;
            font-size: 16px;
            line-height: 24px;
            display: flex;
            overflow: hidden;
            span {
              &:first-child {
                flex: 1;
              }
            }
          }
        }
      }
      .reports {
        background: rgba(102, 118, 237, 0.1);
        p {
          color: #9ebe1d;
        }
        &-content {
          height: 180px;
          word-break: break-all;
          overflow: auto;
          padding: 40px 20px 10px 20px;
          color: #9ebe1d;
          line-height: 24px;
        }
      }
    }
    .center {
      margin: 0 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      img {
        width: 100%;
      }
    }
  }
  :deep(.el-carousel__arrow) {
    display: none;
  }
  :deep(.el-carousel__button) {
    width: 12px;
    height: 12px;
    background: #4d93fc;
    border-radius: 50%;
  }
  :deep(.el-carousel__indicator--horizontal) {
    padding-top: 0;
    padding-bottom: 0;
  }
  :deep(.el-carousel) {
    display: flex;
    flex-direction: column;
    height: 100%;
  }
  :deep(.el-carousel__container) {
    flex: 1;
    overflow: hidden;
  }
  :deep(.el-carousel__item) {
    overflow: auto;
  }
  :deep(.el-carousel__indicators--horizontal) {
    position: static;
    transform: translate(0);
    text-align: center;
  }
}
</style>

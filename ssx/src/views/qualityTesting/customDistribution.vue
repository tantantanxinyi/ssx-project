<template>
  <app-panel title="违规情况分布" :loading="loading">
    <div class="distribution-container">
      <div class="popover shadow" v-show="showPopover" :style="popoverStyle">
        <div class="popover-name">
          <div class="left">
            <span>{{ popoverData.name }}</span>
          </div>
          <div class="right">
            {{ (popoverData.total || 0).toLocaleString() }}
          </div>
        </div>
        <div class="popover-list">
          <div
            v-for="(item, index) in popoverData.data"
            :key="index"
            class="popover-item"
          >
            <div class="left">
              <div :style="{ '--color': item.color }"></div>
              <span>{{ item.name }}</span>
            </div>
            <span class="right">{{ item.data.toLocaleString() }}</span>
          </div>
        </div>
      </div>
      <div class="custom-chart" v-if="titles.length">
        <div class="leagend">
          <div v-for="(s, index) in series" :key="index" class="leagend-item">
            <div :style="getLeagendStyle(s)"></div>
            <span>{{ s.name }}</span>
          </div>
        </div>
        <div class="core">
          <div class="rows">
            <div v-for="(row, index) in rows" class="row" :key="index">
              <span>{{ row.toLocaleString() }}</span>
              <div class="line"></div>
            </div>
          </div>
          <div class="bars">
            <div
              v-for="(key, index) in Object.keys(groupData)"
              :key="index"
              class="bar"
              @mouseleave="handleLeave"
              @mouseenter="(e) => handleEnter(e, groupData[key], key, index)"
            >
              <div class="data">
                <div
                  v-for="(dt, index2) in groupData[key]"
                  :key="index2"
                  :style="getItemStyle(dt)"
                ></div>
              </div>
              <div class="name">{{ key }}</div>
            </div>
          </div>
        </div>
      </div>
      <app-empty v-else />
    </div>
  </app-panel>
</template>

<script setup>
import { watch, ref, computed, nextTick } from "vue";
import { groupNegativeCaseNameApi } from "@/api/znzj";
import { cloneDeep } from "lodash";

const props = defineProps({
  params: {
    type: Object,
    required: true
  },
  totalCount: {
    type: Number,
    default: 0
  },
  illegalCount: {
    type: Number,
    default: 0
  }
});

const titles = ref([]);
const maxCount = ref(0);
const groupData = ref([]);
const rows = ref([]);
const series = ref([]);
const colorList = [
  "#00BBDA",
  "#6AACFC",
  "#8271FF",
  "#FF9F00",
  "#FF524D",
  "#555FFF",
  "#03BC95",
  "#93CA6D",
  "#FAC859",
  "#EE6666"
];
const showPopover = ref(false);
const popoverData = ref({});
const popoverPosition = ref({
  top: 0,
  left: 0
});
const loading = ref(false);

const getItemStyle = computed(() => {
  return (item) => {
    return {
      backgroundColor: item.color,
      height: `${(item.data / maxCount.value) * 100}%`
    };
  };
});

const getLeagendStyle = computed(() => {
  return (item) => {
    return {
      backgroundColor: item.color
    };
  };
});

const popoverStyle = computed(() => {
  return {
    left: popoverPosition.value.left + "px",
    top: popoverPosition.value.top + "px"
  };
});

const init = async () => {
  loading.value = true;
  const p1 = Object.assign({}, props.params, {
    negativeCaseType: ["服务言行类"]
  });
  const p2 = Object.assign({}, props.params, {
    negativeCaseType: ["服务质效类"]
  });
  const { data: data1 } = await groupNegativeCaseNameApi(p1);
  const { data: data2 } = await groupNegativeCaseNameApi(p2);
  loading.value = false;
  let maxCount1 = 0;
  let maxCount2 = 0;
  titles.value = [];
  const data1List = data1.map((item) => {
    maxCount1 += item.countInt;
    return {
      name: item.name,
      stack: "服务言行",
      data: item.countInt
    };
  });
  if (data1List.length) {
    titles.value.push("服务言行");
  }

  const data2List = data2.map((item) => {
    maxCount2 += item.countInt;
    return {
      name: item.name,
      stack: "服务质效",
      data: item.countInt
    };
  });
  if (data2List.length) {
    titles.value.push("服务质效");
  }
  if (!titles.value.length) {
    return;
  }

  //需要向上取整  因为要除以5  取整 保证能整除
  maxCount.value = roundUp(Math.max(maxCount1, maxCount2));
  //添加颜色
  const list = [...data1List, ...data2List].sort((a, b) => {
    return a.name.localeCompare(b.name, "zh-Hans-CN", {
      sensitivity: "accent"
    });
  });
  series.value = createColorList(list);
  rows.value = createRows();
  //分组数据
  groupData.value = groupByStack();
};

const createRows = () => {
  //分成几份
  const count = 5;
  //第一根线在0点
  const res = [];
  for (let i = 0; i < count; i++) {
    res.push((maxCount.value / count) * i);
  }
  res.push(maxCount.value);
  return res.reverse();
};

//向上取整
const roundUp = (num) => {
  //100以下 精确到十位 23 -> 30  100以上 精确到正数第二位   12300 -> 13000   134500 -> 140000
  let numlen = parseInt(num).toString().length;
  const len = Math.max(1, numlen - 1);
  let power = Math.pow(10, len);
  // if (numlen > 2) {
  //   power = Math.pow(10, len - 1);
  // }
  return Math.ceil(num / power) * power;
};

const createColorList = (series) => {
  return series.map((item, index) => {
    return {
      ...item,
      color: colorList[(index % colorList.length) + 1]
    };
  });
};

const groupByStack = () => {
  let result = {};
  series.value.forEach((item) => {
    const stack = item.stack;
    if (!result[stack]) {
      result[stack] = [];
    }
    result[stack].push(item);
  });
  return result;
};

const handleEnter = (e, datas, name, index) => {
  const { layerX, layerY } = e;
  let total = 0;
  datas = cloneDeep(datas);
  datas.forEach((item) => {
    total += item.data;
  });
  popoverData.value = {
    data: datas,
    name: name,
    total: total
  };
  popoverPosition.value = {
    top: layerY - 20,
    left: layerX - 20
  };
  nextTick(() => {
    showPopover.value = true;
  });
};

const handleLeave = () => {
  showPopover.value = false;
};

watch(
  () => props.params,
  () => {
    init();
  },
  {
    immediate: true,
    deep: true
  }
);
</script>

<style lang="scss" scoped>
.distribution-container {
  --text-width: 100px;
  --text-margin: 10px;
  --bar-width: 60px;
  --y-text-color: #818181;
  --x-text-color: #666;
  width: 100%;
  height: 100%;
  position: relative;
  padding-bottom: 50px;
  .custom-chart {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    .leagend {
      width: 100%;
      height: 100px;
      overflow: hidden;
      flex-shrink: 0;
      text-align: center;
      padding: 0 20px;
      &-item {
        display: inline-block;
        margin-right: 10px;
        height: 16px;
        &:first-child {
          margin-left: 0;
        }
        div {
          width: 10px;
          height: 10px;
          display: inline-block;
          margin-right: 4px;
        }
        span {
          font-size: 12px;
        }
      }
    }
    .core {
      flex: 1;
      width: 100%;
      position: relative;
      .rows {
        width: 100%;
        height: 100%;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        .row {
          height: 20%;
          display: flex;
          align-items: flex-end;
          &:first-child {
            //不能占用rows的高度 用绝对定位调整
            height: 16px;
            position: absolute;
            top: -16px;
            left: 0;
            width: 100%;
          }
          span {
            flex-shrink: 0;
            width: var(--text-width);
            margin-right: var(--text-margin);
            text-align: right;
            color: var(--y-text-color);
            font-size: 12px;
            transform: translateY(40%);
          }
          .line {
            width: 100%;
            border-bottom: 1px dashed #cbd2dd;
          }
        }
      }
      .bars {
        height: 100%;
        width: 100%;
        position: absolute;
        top: 0;
        left: 0;
        z-index: 1;
        display: flex;
        justify-content: center;
        //左边坐标的宽度
        padding-left: calc(var(--text-width) + var(--text-margin));
        .bar {
          cursor: pointer;
          width: var(--bar-width);
          height: 100%;
          margin: 0 10px;
          .data {
            height: 100%;
            display: flex;
            flex-direction: column;
            justify-content: flex-end;
            position: relative;
            div {
              overflow: hidden;
              transition: all 0.3s;
            }
            &::after {
              content: "";
              position: absolute;
              width: 1px;
              height: 100%;
              border-right: 1px dashed #cbd2dd;
              display: none;
              left: 50%;
              top: 0;
            }
            &:hover {
              &::after {
                display: block;
              }
            }
          }
          .name {
            font-size: 12px;
            text-align: center;
            color: var(--x-text-color);
            line-height: 30px;
          }
        }
      }
    }
  }
  .popover {
    padding: 4px 10px;
    background-color: #fff;
    color: #666;
    position: absolute;
    z-index: 9999;
    border-radius: 4px;
    width: 450px;
    cursor: pointer;
    font-size: 12px;
    line-height: 24px;
    transform: translateX(-100%);
    border: 1px solid #ddd;
    &-name {
      font-size: 14px;
      display: flex;
      margin-bottom: 4px;
      align-items: center;
      color: var(--el-color-primary);
      .left {
        flex-shrink: 0;
        font-weight: bold;
        display: flex;
        span {
          flex: 1;
          overflow: hidden;
        }
      }
      .right {
        flex: 1;
        text-align: right;
        font-weight: bold;
      }
    }
    &-list {
      font-size: 14px;
    }
    &-item {
      display: flex;
      margin: 2px 0;
      .left {
        flex-shrink: 0;
        display: flex;
        align-items: center;
        div {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background-color: var(--color);
          margin-right: 4px;
        }
        span {
          flex: 1;
          overflow: hidden;
        }
      }
      .right {
        flex: 1;
        text-align: right;
        font-weight: bold;
      }
    }
  }
}
</style>

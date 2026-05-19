<template>
  <app-panel :title="title" :useBg="false" v-bind="$attrs">
    <template #top-right>
      <div className="text-primary text-lg">
        <label v-if="total" className="mr-4">总量：{{ total }}</label>
        <span v-if="qs">
          <span :class="getQsCls(qs)">{{ qs }}</span>
          环比
        </span>
      </div>
    </template>
    <div class="card-items">
      <div
        v-for="(item, index) in types"
        :key="index"
        class="card-item"
        @click="handleSelected(item)"
      >
        <div class="card-item-title">
          <img :src="item.icon" />
          {{ item.title }}
        </div>
        <div class="card-item-core">
          <div class="card-item-core-content">
            <span class="count">
              {{ item.count }}
            </span>
          </div>
          <div class="card-item-core-desc">
            <span class="qs" :class="getQsCls(item.qs)">{{ item.qs }}</span>
            <span class="text">环比</span>
          </div>
          <div class="card-item-core-progress">
            <el-progress
              :percentage="item.percentage"
              :show-text="false"
              :color="getQsColor(item.percentage)"
            />
            <span class="text">问题办结率</span>
          </div>
        </div>
        <span class="card-item-checkbox">
          <el-checkbox-group
            v-model="selectedItems"
            style="display: none"
            @click.stop
          >
            <el-checkbox :label="item.title"></el-checkbox>
          </el-checkbox-group>
          <span
            :class="{
              'checkbox-imitate': true,
              checked: selectedItems.includes(item.title)
            }"
          ></span>
        </span>
      </div>
    </div>
  </app-panel>
</template>

<script setup>
import { ref, watch } from "vue";

const props = defineProps({
  title: {
    type: String,
    default: "数据概览"
  },
  total: {
    type: Number,
    default: 0
  },
  qs: {
    type: String,
    default: ""
  },
  types: {
    type: Array,
    default: () => []
  },
  modelValue: {
    type: Array,
    default: () => []
  }
});

const emit = defineEmits(["update:modelValue", "select"]);

const selectedItems = ref(props.modelValue);

watch(
  () => props.modelValue,
  (newVal) => {
    selectedItems.value = newVal;
  }
);

watch(
  () => selectedItems.value,
  (newVal) => {
    emit("update:modelValue", newVal);
  }
);

const getQsCls = (qs) => {
  let cls = "red";
  if (qs.indexOf("-") > -1) {
    cls = "green";
  }
  return [cls];
};

const getQsColor = (qs) => {
  let color = "#28c8b2";
  let number = Number(qs.toString().replace(/%/g, ""));
  if (number > 50) {
    color = "#ff4949";
  }
  return color;
};

const handleSelected = (item) => {
  emit("select", item);
};
</script>

<style lang="scss" scoped>
@media screen and (max-width: 1599px) {
  .card-item {
    min-width: 33.33% !important;
    &:nth-child(3)::after {
      display: none !important;
    }
  }
}
.app-panel-body {
  .card-items {
    display: flex;
    box-shadow: 0px 0px 6px 0px rgba(171, 178, 190, 0.15);
    //左右两边的阴影需要处理下
    width: calc(100% - 4px);
    margin: 0 2px;
    background-color: #fff;
    border-radius: 10px;
    flex-wrap: wrap;
    .card-item {
      position: relative;
      top: 0;
      left: 0;
      padding: 12px 24px;
      flex: 1;
      position: relative;
      min-width: auto;
      cursor: pointer;
      &:after {
        content: "";
        display: block;
        width: 1px;
        height: 80px;
        background-color: #cbd2dd;
        opacity: 0.6;
        position: absolute;
        top: 30px;
        right: 0;
      }
      &:last-child:after {
        display: none;
      }
      &-title {
        display: flex;
        align-items: center;
        line-height: 24px;
        font-size: 20px;
        color: #000;
        img {
          width: 24px;
          height: 24px;
          vertical-align: -4px;
          margin-right: 8px;
        }
      }
      &-core {
        text-align: center;
        &-content {
          height: 32px;
          margin: 5px 0 3px 0;
          .count {
            line-height: 32px;
            font-size: 24px;
            color: #3374eb;
            font-weight: bold;
          }

          .percentage {
            font-size: 16px;
            color: #000;
          }
        }
        &-desc {
          width: 150px;
          margin: 0 auto;
          line-height: 20px;
          color: #666;
          font-size: 14px;
          display: flex;
          .qs {
            display: block;
            flex: 1;
            font-size: 16px;
            margin-right: 4px;
            text-align: right;
          }
          .text {
            width: 100px;
          }
        }
        &-progress {
          margin: 0 auto;
          height: 20px;
          line-height: 20px;
          font-size: 14px;
          color: #666;
          display: flex;
          width: 150px;
          padding-left: 8px;
          .el-progress {
            flex: 1;
            margin-right: 4px;
          }
          .text {
            width: 100px;
          }
        }
      }
      &-checkbox {
        position: absolute;
        top: 10px;
        right: 20px;
        z-index: 1;
        .checkbox-imitate {
          display: block;
          width: 18px;
          height: 18px;
          background-color: #cbd2dd;
          border-radius: 5px;
          cursor: pointer;
          &.checked {
            background-color: var(--el-color-primary);
            &:after {
              content: "\2713";
              color: #fff;
              text-align: center;
              display: block;
              width: 100%;
              height: 100%;
              line-height: 16px;
              transform: scaleX(1.3);
            }
          }
        }
      }
    }
  }

  .mt-16 {
    margin-top: 16px;
  }

  .chart {
    height: 240px;
  }

  .flex {
    display: flex;
    .left,
    .right {
      flex: 1;
      overflow: hidden;
    }
    .right {
      margin-left: 16px;
    }
  }
  .top-table {
    padding: 16px;
    :deep(.el-table) {
      --el-table-header-text-color: #000;
      width: 100%;
    }
  }
}
</style>

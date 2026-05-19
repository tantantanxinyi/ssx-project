<template>
  <app-panel :loading="loading" :empty="!top10.length">
    <div class="title">
      <span>历史政策相关诉求</span>
      <span class="label">TOP10</span>
    </div>
    <div class="p-5">
      <div class="top10" :style="containerStyle">
        <div class="row flex" v-for="(item, idx) in top10" :key="idx">
          <div class="flex-1 flex overflow-hidden items-center">
            <div class="rank flex-shrink-0" :class="`rank-${idx + 1}`">
              <span v-if="idx > 2"
                ><i>{{ idx + 1 }}</i></span
              >
            </div>
            <div class="label mx-4 flex-1" :title="item[labelField]">
              {{ item[labelField] }}
            </div>
          </div>
          <div class="progress w-[120px] pr-[10px]">
            <div class="progress-row overflow-hidden">
              <div
                class="bar"
                :style="barStyle(item[percentField], item.color)"
              ></div>
            </div>

            <div class="value" :style="valueStyle" :title="item.count">
              {{ item.count }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </app-panel>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  data: {
    type: Array,
    default: () => []
  },
  loading: {
    type: Boolean,
    default: false
  },
  labelField: {
    type: String,
    default: "label"
  },
  percentField: {
    type: String,
    default: "countRate"
  },
  keyField: {
    type: String
  },
  color: {
    type: String,
    default: "#D9EFFF"
  },
  rowsPerCol: {
    type: Number,
    default: 5
  },
  rowHeight: {
    type: Number,
    default: 32
  },
  rowGap: {
    type: Number,
    default: 12
  },
  colGap: {
    type: Number,
    default: 24
  },
  height: {
    default: Number,
    default: 12
  },
  valueWidth: {
    default: Number,
    default: 80
  }
});

const top10 = computed(() => {
  return (props.data || []).slice(0, 10);
});

const valueStyle = computed(() => {
  return {
    width: `${props.valueWidth}px`
  };
});

const barStyle = (value, color) => {
  return {
    width: `${value}%`,
    background: color
  };
};

const containerStyle = computed(() => {
  const height =
    props.rowsPerCol * props.rowHeight + (props.rowsPerCol - 1) * props.rowGap;
  return {
    height: height + "px",
    rowGap: props.rowGap + "px",
    columnGap: props.colGap + "px"
  };
});
</script>

<style scoped lang="scss">
.top10 {
  display: flex;
  flex-direction: column;
  flex-wrap: wrap;
}

.title {
  padding: 20px 30px 0 20px;
  font-weight: 700;
  font-size: 18px;
  .label {
    color: #3374eb;
    margin-left: 4px;
  }
}

.row {
  // display: grid;
  // grid-template-columns: 28px auto 1fr;
  // align-items: center;
  // gap: 12px;
  width: 50%;
}

.rank {
  position: relative;
  width: 25px;
  height: 28px;
  text-align: center;
  color: #fff;
  background: url("@/assets/images/pm.png") no-repeat center center;
  span {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    font-size: 16px;
    font-family:
      Arial,
      Arial-Bold Italic;
    font-weight: 700;
    text-align: center;
    color: #ffffff;
  }
}

.label {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.progress {
  display: flex;
  align-items: center;
  gap: 8px;
  &-row {
    position: relative;
    width: 100%;
    height: 12px;
    background-color: #d9efff;
    border-radius: 100px;
  }
}

.bar {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 12px;
  border-radius: 100px;
  background: linear-gradient(90deg, #54c0ff, #3374eb);
}

:deep(.el-progress) {
  flex: 1;
}

:deep(.el-progress-bar__outer) {
  background-color: #f2f3f5;
}

.value {
  color: #1b2337;
  min-width: 28px;
  text-align: left;
  font-weight: 700;
}

.rank-1 {
  width: 25px;
  height: 28px;
  background: url("@/assets/images/sort-1.png") no-repeat center center;
  background-size: 100% 100%;
}
.rank-2 {
  width: 25px;
  height: 28px;
  background: url("@/assets/images/sort-2.png") no-repeat center center;
  background-size: 100% 100%;
}
.rank-3 {
  width: 25px;
  height: 28px;
  background: url("@/assets/images/sort-3.png") no-repeat center center;
  background-size: 100% 100%;
}

:deep(.el-progress-bar__outer) {
  background-color: #d9efff;
}

:deep(.el-progress-bar__inner) {
  background: linear-gradient(90deg, #54c0ff, #3374eb);
}
</style>

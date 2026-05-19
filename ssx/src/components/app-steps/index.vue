<template>
  <div class="app-steps" ref="stepsRef">
    <div
      v-for="(row, index) in rows"
      class="app-steps-row"
      :key="index"
      :class="{ active: isActiveRow(index), single: rows.length === 1 }"
    >
      <div
        v-for="(item, index2) in row"
        class="app-step"
        :class="{
          first: isFirst(index2),
          last: isLast(item, index2),
          'all-last': isAllLast(item),
          active: item.index <= props.active
        }"
        :key="index2"
        :style="style(index2)"
      >
        <span v-show="isShow(index2)"><slot v-bind="{ item }"></slot></span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, onMounted } from "vue";
import { useResize } from "@/hooks/useResize";
const props = defineProps({
  data: {
    type: Array,
    default: () => []
  },
  active: {
    type: Number,
    default: 0
  },
  warpNumber: {
    type: Number,
    default: 20
  }
});

const stepsRef = ref(null);
const stepsWidth = ref(0);

const isFirst = (index2) => {
  return index2 === 0;
};

const isLast = (item, index2) => {
  return (
    index2 === props.warpNumber - 1 || item.index === props.data.length - 1
  );
};

const isAllLast = computed(() => {
  return (item) => {
    return item.index === props.data.length - 1;
  };
});

const isActiveRow = computed(() => {
  return (index) => {
    return Math.floor(props.active / props.warpNumber) - 1 >= index;
  };
});

const isShow = computed(() => {
  return (index) => {
    const width = 100 / (props.warpNumber - 1);
    const singleWidth = (width / 100) * stepsWidth.value;
    if (singleWidth < 65) {
      return index % 2 === 0;
    }
    return true;
  };
});

const rows = computed(() => {
  if (props.warpNumber > 0) {
    return props.data
      .map((item, index) => {
        return {
          data: item,
          index
        };
      })
      .reduce((prev, cur) => {
        if (cur.index % props.warpNumber === 0) {
          prev.push([cur]);
        } else {
          prev[prev.length - 1].push(cur);
        }
        return prev;
      }, []);
  } else {
    return [
      props.data.map((item, index) => {
        return {
          data: item,
          index
        };
      })
    ];
  }
});

const style = computed(() => {
  return (index2) => {
    if (isFirst(index2)) {
      return {
        width: 0
      };
    } else {
      const width = 100 / (props.warpNumber - 1);
      return {
        width: (width / 100) * stepsWidth.value + "px"
      };
    }
  };
});

useResize(stepsRef, () => {
  stepsWidth.value = stepsRef.value.clientWidth - 40;
});

onMounted(() => {
  stepsWidth.value = stepsRef.value.clientWidth - 40;
});
</script>

<style lang="scss" scoped>
.app-steps {
  width: 100%;
  display: flex;
  flex-direction: column;
  padding: 6px 20px;
  &-row {
    display: flex;
    position: relative;
    flex-wrap: nowrap;
    &:nth-child(odd) {
      &:not(:last-child) {
        &:after {
          content: "";
          position: absolute;
          width: 2px;
          height: 100%;
          background-color: #a8abb2;
          z-index: 0;
          right: 4px;
          top: 0;
          transition: all 0.1s;
        }
      }
      .app-step {
        & > span {
          white-space: nowrap;
        }
        &:before {
          //点
          content: "";
          position: absolute;
          top: 0;
          right: -4px;
          width: 10px;
          height: 10px;
          border-radius: 10px;
          background-color: #cbd2dd;
          z-index: 1;
          transition: all 0.1s;
        }
        &:not(.first) {
          span {
            position: relative;
            left: 15px;
          }
          &:after {
            //线
            content: "";
            position: absolute;
            top: 4px;
            left: 0;
            width: 100%;
            height: 2px;
            background-color: #a8abb2;
            z-index: 0;
            transition: all 0.1s;
          }
        }
        &.first {
          text-align: left;
          &:before {
            left: 0;
          }
          span {
            position: relative;
            left: -10px;
          }
        }
        &.last {
          &:before {
            right: 0;
          }
          span {
            position: relative;
            left: -10px;
          }
          &.all-last {
            &:before {
              right: -4px;
            }
            span {
              left: 15px;
            }
          }
        }
      }
    }
    &:nth-child(even) {
      justify-content: flex-start;
      flex-direction: row-reverse;
      &:not(:last-child) {
        &:after {
          content: "";
          position: absolute;
          width: 2px;
          height: 100%;
          background-color: #a8abb2;
          z-index: 0;
          left: 4px;
          top: 0;
          transition: all 0.1s;
        }
      }
      .app-step {
        text-align: left;
        span {
          position: relative;
          left: -20px;
        }
        &:before {
          //点
          content: "";
          position: absolute;
          top: 0;
          left: -6px;
          width: 10px;
          height: 10px;
          border-radius: 10px;
          background-color: #cbd2dd;
          z-index: 1;
          transition: all 0.1s;
        }

        &:not(.first) {
          &:after {
            //线
            content: "";
            position: absolute;
            top: 4px;
            right: 0;
            width: 100%;
            height: 2px;
            background-color: #a8abb2;
            z-index: 0;
            transition: all 0.1s;
          }
        }
        &.first {
          text-align: right;
          &:before {
            left: auto;
            right: 0;
          }
          span {
            position: relative;
            left: -30px;
          }
        }
        &.last {
          &:before {
            right: auto;
            left: 0;
          }
          span {
            position: relative;
            left: 10px;
          }
          &.all-last {
            &:before {
              left: -10px;
            }
            span {
              left: -22px;
            }
          }
        }
      }
    }
    &.active {
      &:after {
        background-color: #3374eb !important;
      }
    }
    &.single {
      .app-step {
        &.first {
          span {
            left: -15px;
          }
        }
        &.last {
          span {
            left: 15px;
          }
        }
      }
    }
  }
  .app-step {
    flex-shrink: 0;
    padding: 10px 0;
    position: relative;
    text-align: right;
    color: #808792;
    font-size: 14px;

    &.active {
      &:before {
        background-color: #3374eb !important;
      }
      &:after {
        background-color: #3374eb !important;
      }
    }
  }
}
</style>

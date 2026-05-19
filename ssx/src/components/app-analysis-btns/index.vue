<template>
  <div class="app-anslysis-btns" :class="cls">
    <span class="item" v-if="showKey1">
      <img src="@/assets/images/phone.png" />
      <span>{{ data[key1] || "0" }}</span>
    </span>
    <span class="item" v-if="showKey2">
      <img v-if="bhl < 0" src="@/assets/images/bhl-down.png" />
      <img v-else-if="bhl == 0" src="@/assets/images/zero.png" />
      <img v-else src="@/assets/images/bhl.png" />
      <span>{{ bhl }}%</span>
    </span>
    <span v-if="showKey3" class="item">
      <img src="@/assets/images/check.png" />
      <span>{{ data[key3] || "0%" }}</span>
    </span>
    <span class="item time" v-if="publishTime">
      <img src="@/assets/images/date.png" />
      <span> 发布时间：</span>
      <span>{{ publishTime.substring(0, 10) }}</span>
    </span>
  </div>
</template>
<script setup>
import { computed } from "vue";

const props = defineProps({
  data: {
    type: Object,
    default: () => ({})
  },
  showKey1: {
    type: Boolean,
    default: true
  },
  showKey2: {
    type: Boolean,
    default: true
  },
  showKey3: {
    type: Boolean,
    default: true
  },
  key1: {
    type: String,
    default: "sql"
  },
  key2: {
    type: String,
    default: "countRate"
  },
  key3: {
    type: String,
    default: "solve"
  },
  align: {
    type: String,
    default: "right"
  },
  publishTime: {
    type: String,
    default: ""
  }
});
/**变化量 */
const bhl = computed(() =>
  props.data[props.key2] ? props.data[props.key2].replace(/%/g, "") : 0
);
const cls = computed(() => {
  return `align-${props.align}`;
});
</script>
<style scoped lang="scss">
.app-anslysis-btns {
  display: flex;
  align-items: center;
  &.align-right {
    justify-content: flex-end;
    .item {
      margin-left: 20px;
      margin-right: 0;
    }
  }
  .item {
    font-size: 16px;
    color: #1b2337;
    display: flex;
    align-items: center;
    margin-right: 20px;
    margin-left: 0;
  }
  .time {
    display: flex;
    align-items: center;
    align-self: flex-end;
    margin-right: 0;
    img {
      margin-right: 2px;
      width: 22px;
      height: 22px;
    }
  }
  img {
    margin-right: 8px;
    width: 16px;
    height: 16px;
  }
}
</style>

<template>
  <span class="ratio-chain" :class="qs"
    >{{ text }}<img :src="srcs[qs]" /><span>{{ absRatio }}</span></span
  >
</template>

<script setup>
import { computed } from "vue";
import up from "@/assets/images/up.png";
import zero from "@/assets/images/zero.png";
import down from "@/assets/images/bhl-down.png";
const props = defineProps({
  ratio: {
    type: String,
    default: "0%"
  },
  text: {
    type: String,
    default: "环比"
  }
});

const srcs = {
  zero,
  up,
  down
};

const qs = computed(() => {
  let ratio = Number(props.ratio ? props.ratio.replace(/%/g, "") : 0);
  if (ratio === 0) {
    return "zero";
  } else if (ratio > 0) {
    return "up";
  } else {
    return "down";
  }
});

const absRatio = computed(() => {
  return props.ratio;
});
</script>

<style lang="scss">
.ratio-chain {
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 24px;
  color: #9d9d9d;
  font-size: 18px;
  img {
    margin: 0 10px;
  }
  &.up {
    span {
      color: #f00;
    }
  }
  &.down {
    span {
      color: #28c8b2;
    }
  }
}
</style>

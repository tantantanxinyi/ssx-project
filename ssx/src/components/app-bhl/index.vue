<template>
  <span class="bh-text">
    {{ text }}
    <img v-if="isPositive(text)" src="@/assets/images/bhl.png" />
    <img v-if="isZero(text)" src="@/assets/images/zero.png" />
    <img v-if="isNegative(text)" src="@/assets/images/bhl-down.png" />
  </span>
</template>

<script setup>
const props = defineProps({
  text: {
    type: String,
    default: "0.0%"
  }
});

const isPositive = (str) => {
  return Number(str.toString().replace(/\%/, "")) > 0;
};

const isZero = (str) => {
  return Number(str.toString().replace(/\%/, "")) === 0;
};

const isNegative = (str) => {
  return Number(str.toString().replace(/\%/, "")) < 0;
};
</script>

<style lang="scss" scoped>
.bh-text {
  display: flex;
  align-items: center;
  justify-content: center;
  img {
    width: 16px;
    margin-left: 8px;
  }
}
</style>

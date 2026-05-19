<template>
  <div class="bottom center-style">
    <span class="item">
      <img src="@/assets/images/phone.png" />
      <span>{{ data[defaultProps.sql] || "" }}</span>
    </span>
    <span class="item">
      <img v-if="bhl < 0" src="@/assets/images/bhl-down.png" />
      <img v-else-if="bhl == 0" src="@/assets/images/zero.png" />
      <img v-else src="@/assets/images/bhl.png" />
      <span>{{ bhl }}%</span>
    </span>
    <span v-if="isShowJjl" class="item">
      <img src="@/assets/images/check.png" />
      <span>{{ data[defaultProps.jjl] || "0%" }}</span>
    </span>
  </div>
</template>
<script setup>
import { computed } from "vue";

const props = defineProps({
  /**数据 */
  data: {
    type: Object,
    default: () => ({})
  },
  /**是否展示解决率 */
  isShowJjl: {
    type: Boolean,
    default: true
  },
  /**对应取值key */
  defaultProps: {
    type: Object,
    default: () => ({
      sql: "sql", //诉求量
      bhl: "bhl", //变化量
      jjl: "jjl" //解决率
    })
  }
});
/**变化量 */
const bhl = computed(() =>
  props.data[props.defaultProps.bhl]
    ? props.data[props.defaultProps.bhl].replace(/%/g, "")
    : 0
);
</script>
<style scoped lang="scss">
.bottom {
  display: flex;
  align-items: center;
  .item {
    font-size: 16px;
    color: #1b2337;
    display: flex;
    align-items: center;
    margin-right: 20px;
  }
  img {
    margin-right: 8px;
    width: 16px;
    height: 16px;
  }
}
</style>

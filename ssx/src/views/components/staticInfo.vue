<template>
  <div class="static-info">
    <div
      v-for="(item, index) in data"
      :key="index"
      class="static-info-item"
      :class="{
        allowClick: item.numClick && typeof item.numClick === 'function'
      }"
      @click="handleClick(item)"
    >
      <div class="title">
        <span>{{ item.title }}</span
        ><el-tooltip
          v-if="item.tooltip"
          effect="light"
          :content="item.tooltip"
          placement="top"
        >
          <el-icon class="tooltip">
            <QuestionFilled />
          </el-icon>
        </el-tooltip>
      </div>
      <div
        :class="{
          desc: true,
          'text-black': !(item.numClick && typeof item.numClick === 'function')
        }"
      >
        {{ item.desc }}
      </div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  data: {
    type: Array,
    default: () => []
  }
});

const handleClick = (item) => {
  if (item.numClick && typeof item.numClick === "function") {
    item.numClick();
  }
};
</script>

<style lang="scss" scoped>
.static-info {
  display: flex;
  flex-wrap: wrap;
  padding-top: 8px;
  &-item {
    width: calc(25% - 15px);
    margin-right: 20px;
    margin-bottom: 20px;
    height: 100px;
    background-size: auto 100%;
    background-position: right center;
    background-repeat: no-repeat;
    padding: 15px 0 15px 30px;
    background-color: #fff;
    border-radius: 16px;
    overflow: hidden;
    &:nth-child(1) {
      background-image: url("@/assets/images/overview/2.png");
    }
    &:nth-child(2) {
      background-image: url("@/assets/images/overview/1.png");
    }
    &:nth-child(3) {
      background-image: url("@/assets/images/overview/2.png");
    }
    &:nth-child(4) {
      background-image: url("@/assets/images/overview/1.png");
      margin-right: 0;
    }
    &:nth-child(5) {
      background-image: url("@/assets/images/overview/3.png");
    }
    &:nth-child(6) {
      background-image: url("@/assets/images/overview/1.png");
    }
    &:nth-child(7) {
      background-image: url("@/assets/images/overview/2.png");
    }

    .title {
      font-size: 16px;
      margin-bottom: 8px;
      i {
        color: #ffa500;
        margin-left: 4px;
        vertical-align: -2px;
      }
    }
    .desc {
      font-size: 20px;
      color: #3374eb;
    }
  }
  .allowClick:hover {
    cursor: pointer;
    box-shadow: 0 0 10px rgba(51, 116, 235, 0.5);
    transition: all 0.3s;
  }
  .text-black {
    color: #1b2337;
  }
}
</style>

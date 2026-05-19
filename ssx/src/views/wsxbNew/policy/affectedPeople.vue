<template>
  <div class="grid-container">
    <div class="header">
      <div class="title">
        <slot name="title">
          <span>{{ title }}</span>
          <span v-if="!loading" class="title"
            >{{ total.toFormat() }}{{ totalUnit }}</span
          >
        </slot>
      </div>
      <div class="extra">
        <slot name="extra">{{ note }}</slot>
      </div>
    </div>

    <app-loading v-if="loading" class="loading calc-height"></app-loading>
    <app-empty v-else-if="!items.length" class="calc-height" />
    <div v-else class="grid grid-cols-3 grid-wrapper">
      <div v-for="(item, idx) in items" :key="idx" class="grid-item">
        <div class="icon-wrap">
          <img :src="item.icon" alt="" />
        </div>
        <div class="content">
          <div class="label">{{ item.title }}</div>
          <div class="type">{{ item.type }}</div>
          <div class="value">{{ item.count.toFormat() }}人</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  title: {
    type: String,
    default: ""
  },
  note: { type: String, default: "" },
  unit: { type: String, default: "人" },
  totalUnit: { type: String, default: "人" },
  total: { type: [Number, String], default: 0 },
  loading: { type: Boolean, default: false },
  items: {
    type: Array,
    default: () => []
  }
});
</script>

<style lang="scss" scoped>
.calc-height {
  height: 170px;
  min-height: 170px !important;
}
@media screen and (max-width: 1780px) {
  .grid-wrapper {
    grid-template-columns: repeat(2, 1fr);
  }
  .calc-height {
    height: 255px;
  }
}

.grid-container {
  background: transparent;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.header {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 20px 0 10px 20px;
}

.title {
  font-size: 18px;
  font-weight: 700;
  display: flex;
  // align-items: baseline;
  gap: 10px;
}

.extra {
  font-size: 12px;
  color: #808695;
}

.loading {
  padding: 16px 0;
  color: #808695;
  text-align: center;
}

.type {
  font-size: 16px;
  color: #1b2337;
}

.grid-item {
  display: flex;
  align-items: center;
  gap: 8px;
  border-radius: 8px;
  padding: 12px 14px;
}

.icon-wrap {
  width: 60px;
  height: 60px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.icon-wrap img {
  width: 100%;
  height: 100%;
}

.icon-fallback {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  background: #3b82f6;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
}

.content {
  // display: flex;
  // flex-direction: column;
  // gap: 6px;
}

.label {
  font-size: 14px;
  color: #808792;
}

.value {
  font-size: 16px;
  font-weight: 600;
}
</style>

<template>
  <div class="time-dropdown">
    <app-dropdown v-bind="$attrs" trigger="click" :hide-on-click="false">
      <template #dropdown>
        <div class="time-select">
          <div class="list">
            <div
              v-for="(item, index) in sortSelect"
              :key="index"
              class="item"
              :class="{ active: index === type }"
            >
              {{ item.label }}
            </div>
          </div>
          <el-divider class="divider" />
          <div class="custom">
            <label>自定义</label>
            <div class="row">
              <span>从</span>
              <el-date-picker v-model="startDate" type="date" />
            </div>
            <div class="row">
              <span>至</span>
              <el-date-picker v-model="endDate" type="date" />
            </div>
          </div>
        </div>
      </template>
    </app-dropdown>
  </div>
</template>

<script setup>
import { ref } from "vue";
const sortSelect = [
  {
    label: "时间"
  },
  {
    label: "一天内"
  },
  {
    label: "一周内"
  },
  {
    label: "一月内"
  },
  {
    label: "一年内"
  }
];

const type = ref(0);

const startDate = ref("");
const endDate = ref("");
</script>

<style lang="scss" scoped>
.time-select {
  width: 260px;
  .title {
    color: #c4c7ce;
    line-height: 32px;
  }
  .divider {
    margin: 12px 0;
  }
  .list {
    .item {
      line-height: 32px;
      padding: 0 8px;
      border-radius: 4px;
      cursor: pointer;
      &.active {
        color: #c4c7ce;
        background-color: #fff;
        cursor: not-allowed;
      }
      &:not(.active):hover {
        background-color: rgba(78, 110, 242, 0.08);
        color: #315ef0;
      }
    }
  }
  .custom {
    label {
      font-size: 13px;
    }
    .row {
      margin-top: 10px;
      span {
        margin-right: 8px;
      }
    }
  }
}
</style>

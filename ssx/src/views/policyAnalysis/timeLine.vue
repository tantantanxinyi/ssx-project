<template>
  <div class="timeline-wrapper">
    <div class="timeline" v-if="timelineData.length">
      <div class="timeline-line-container">
        <div
          v-for="(item, index) in timelineData"
          :key="index"
          class="timeline-event"
        >
          <div class="timeline-date" @click="handleClick(item)">
            <div class="time-label">
              {{ item.newPublishTime && item.newPublishTime.substring(0, 10) }}
            </div>
          </div>
          <div class="timeline-marker"></div>
          <div class="timeline-content" @click="handleClick(item)">
            <div class="content-type">{{ item.fileRelation }}：</div>
            <div class="content-text">
              {{ item.leftTitle }}
              <img src="@/assets/images/right-arrow.png" />{{ item.rightTitle }}
            </div>
          </div>
        </div>
      </div>
    </div>
    <app-empty v-else />
    <app-dialog
      :use-padding="false"
      v-model="visible"
      width="1000px"
      :title="`【${currentRow.fileRelation}】推理依据`"
    >
      <div class="dialog-core">
        <div class="dialog-row">
          <label>主文件1：</label>{{ currentRow.leftTitle }}
        </div>
        <div class="dialog-row">
          <label>主文件2</label>：{{ currentRow.rightTitle }}
        </div>
        <div class="dialog-row">
          <label>推理过程：</label>
          <div>{{ currentRow.relatedBasis }}</div>
        </div>
      </div>
    </app-dialog>
  </div>
</template>

<script setup>
import { ref, watch } from "vue";

const props = defineProps({
  data: {
    type: Array,
    required: []
  }
});

const timelineData = ref([]);
const visible = ref(false);
const currentRow = ref({});

const handleClick = (item) => {
  currentRow.value = item;
  visible.value = true;
};

watch(
  () => props.data,
  (val) => {
    timelineData.value = val;
  },
  { immediate: true }
);
</script>

<style scoped lang="scss">
.timeline-wrapper {
  width: 100%;
  height: 100%;
  overflow-y: scroll;
}

.timeline-line-container {
  position: relative;
  padding: 24px;
}

.timeline-event {
  display: flex;
  align-items: center;
  padding-bottom: 32px;
  position: relative;
  font-size: 14px;
  align-items: flex-start;
  &:after {
    content: "";
    display: block;
    position: absolute;
    height: 100%;
    width: 1px;
    background-color: #abc0e4;
    top: 0;
    left: 118px;
  }
  &:first-child {
    &:after {
      height: 100%;
      top: 0;
    }
  }
  &:last-child {
    &:after {
      height: 0;
    }
  }
}

.timeline-date {
  width: 100px;
  text-align: right;
  word-break: break-all;
  flex-shrink: 0;
  margin-top: -3px;
  color: #666;
}

.timeline-marker {
  width: 12px;
  height: 12px;
  background-color: #abc0e4;
  border-radius: 50%;
  position: relative;
  z-index: 10;
  flex-shrink: 0;
  margin: 0 12px;
}

.timeline-content {
  flex-grow: 1;
  word-break: break-all;
  cursor: pointer;
  margin-top: -3px;
  .content-type {
    color: #3374eb;
    margin-bottom: 4px;
  }
  .content-text {
    color: #333;
    line-height: 24px;
    img {
      margin: 0 10px;
    }
  }
}

.dialog-core {
  padding: 0 20px;
  .dialog-row {
    line-height: 32px;
    color: #333;
    font-size: 16px;
    margin-bottom: 20px;
    &:last-child {
      margin-bottom: 0;
      margin-top: 40px;
    }
    label {
      font-weight: bold;
      color: #000;
    }
  }
}
</style>

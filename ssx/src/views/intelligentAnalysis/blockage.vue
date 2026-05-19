<template>
  <div class="intel-events">
    <div class="intel-events-top">
      <div class="intel-events-top-left">
        <app-sort-tag-group :tags="tags" v-model="tagValue" />
      </div>
    </div>
    <div class="intel-events-list">
      <List
        useScrollbar
        :params="requestParams"
        :useDetail="false"
        :text="text"
        @ready="handleReady"
        @unready="handleUnready"
      ></List>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import { getFullAreaArray } from "@/utils/common";
import { labelMapToArray } from "@/utils/labels";
import List from "../blockageAnalysis/list.vue";
const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  },
  text: {
    type: String,
    default: "暂无数据"
  }
});

const tags = [
  {
    key: "sql",
    title: "诉求量"
  },
  {
    key: "bhl",
    title: "环比"
  }
];

const tagValue = ref({
  key: "sql",
  type: "desc"
});

const requestParams = computed(() => {
  const { areaLabel, startTime, endTime, specificDescription } = props.params;
  let fullFormatValue = getFullAreaArray([areaLabel]);
  let fullFormatValueLabels = labelMapToArray(
    fullFormatValue.length ? fullFormatValue[0] : {}
  );
  return {
    startTime,
    endTime,
    labels: fullFormatValueLabels,
    orderKey: tagValue.value.key,
    orderType: tagValue.value.type,
    specificDescription: specificDescription,
    type: "1"
  };
});

const emit = defineEmits(["ready", "unready"]);

const handleReady = () => {
  emit("ready");
};

const handleUnready = () => {
  emit("unready");
};
</script>

<style lang="scss" scoped>
.intel-events {
  height: 100%;
  padding: 0 20px 10px 20px;
  display: flex;
  flex-direction: column;
  &-top {
    padding: 20px 10px 10px 10px;
    display: flex;
    &-left {
      flex: 1;
    }
  }
  &-list {
    flex: 1;
    overflow: auto;
  }
}

.blockage {
  height: 100%;
}
</style>

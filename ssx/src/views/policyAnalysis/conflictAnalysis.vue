<template>
  <div class="conflict-analysis">
    <div class="search-right">
      <app-time-popover
        class="search-right-item"
        v-model:startTime="startTime"
        v-model:endTime="endTime"
      />
      <app-area-format-popover class="search-right-item" v-model="area" />
    </div>
    <div class="conflict-analysis-core">
      <div class="conflict-analysis-core-scroll">
        <div class="conflict-analysis-core-left">
          <Overview :params="newParams" />
          <Type
            :params="newParams"
            @loaded="handleTypeLoaded"
            @click="handleTypeClick"
          />
          <Top
            :params="newParams"
            @loaded="handleTopLoaded"
            :conflict-type="conflictType"
            @click="handleTopClick"
            ref="topRef"
          />
        </div>
        <div class="conflict-analysis-core-right">
          <Rank
            :params="newParams"
            :options="typeList"
            :top-list="topList"
            :conflict-type="conflictType"
            :policy-file-name="policyFileName"
            @show-report="handleShowReport"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import { convertToNewArea } from "@/hooks/useArea";
import Overview from "./conflict/overview.vue";
import Type from "./conflict/type.vue";
import Top from "./conflict/top.vue";
import Rank from "./conflict/rank.vue";
const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  }
});

const emit = defineEmits(["show-report"]);
const startTime = ref(props.params.startTime);
const endTime = ref(props.params.endTime);
const paramsLabels = props.params.labels || [];
const typeList = ref([]);
const topList = ref([]);
const conflictType = ref("");
const policyFileName = ref("");
const topRef = ref();

//通过areaCode 赋值
const area = ref(convertToNewArea(paramsLabels));

const newParams = computed(() => {
  return {
    startTime: startTime.value,
    endTime: endTime.value,
    areaLabels: area.value,
    taxTypeSecond: props.params.taxType
  };
});

const handleTypeLoaded = (options) => {
  typeList.value = options;
};

const handleTypeClick = (type) => {
  conflictType.value = type;
  //冲突类型切换 需要重置政策的状态
  //policyFileName.value = "";
  //topRef.value.resetActive();
};

const handleTopLoaded = (data) => {
  topList.value = data;
};

const handleTopClick = (item) => {
  if (item !== null) {
    policyFileName.value = item.name;
  } else {
    policyFileName.value = "";
  }
};

const handleShowReport = (row) => {
  emit("show-report", row);
};
</script>

<style lang="scss" scoped>
.conflict-analysis {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  .search-right {
    padding-top: 12px;
    margin-bottom: 12px;
    width: 100%;
    height: 44px;
    display: flex;
    justify-content: flex-end;
    align-items: center;
    z-index: 100;
    :deep(.search-right-item) {
      margin-right: 20px;
    }
    .report-button {
      .report-icon {
        display: inline-block;
        width: 14px;
        height: 14px;
        background: url("@/assets/images/analysis.png") no-repeat center;
        background-size: 100%;
      }
      &:hover {
        .report-icon {
          background: url("@/assets/images/analysis_hover.png") no-repeat center;
          background-size: 100%;
        }
      }
    }
  }
  &-core {
    flex: 1;
    overflow: auto;
    &-scroll {
      height: 830px;
      display: flex;
    }
    &-left {
      flex: 1;
      overflow: hidden;
      .conflict-panel {
        margin-bottom: 20px;
      }
      .conflict-panel:last-child {
        margin-bottom: 0;
      }
    }
    &-right {
      margin-left: 20px;
      flex: 1;
      overflow: hidden;
      background-color: #fff;
      border-radius: 20px;
      padding: 20px;
    }
  }
}
</style>

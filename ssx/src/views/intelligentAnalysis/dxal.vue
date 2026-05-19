<template>
  <div class="h-full">
    <div class="intel-questions">
      <div class="intel-questions-top">
        <div class="intel-questions-top-left">
          <app-sort-tag-group :tags="tags" v-model="tagValue" />
        </div>
        <div class="intel-questions-top-right">
          <app-select-popover
            v-model="issueType"
            :options="options"
            valueKey="value"
            nameKey="value"
            label="类型"
            multiple
          />
        </div>
      </div>
      <div
        class="intel-questions-list"
        v-if="requestParams.labels && requestParams.labels.length"
      >
        <app-page-list
          useScrollbar
          :request-params="requestParams"
          :request-fn="pageTypicalApi"
          @requested="handleRequested"
          ref="appPageListRef"
          :text="text"
        >
          <template v-slot="item">
            <div class="dxal-item" @click="handleClick(item)">
              <div class="dxal-item-checkbox">
                <el-checkbox
                  :key="item.caseId"
                  v-model="checkedMap[item.caseId]"
                  @click.stop.prevent="handleClick(item)"
                  :disabled="checkboxDisabled && !checkedMap[item.caseId]"
                />
              </div>
              <div class="dxal-item-right">
                <div class="dxal-item-top">
                  <div
                    class="dxal-item-top-title"
                    @click.stop="handleDetail(item)"
                  >
                    <app-ellipsis>{{
                      item.taxpayerDemandSummary
                    }}</app-ellipsis>
                  </div>
                  <div class="dxal-item-top-type">{{ item.issueType }}</div>
                </div>
                <div class="dxal-item-content">
                  <app-ellipsis mutil :row="2" :title="item.questionContent">
                    {{ item.questionContent }}
                  </app-ellipsis>
                </div>
                <div class="dxal-item-footer">
                  <ul class="label">
                    <li v-for="(items, index) in item.labels" :key="index">
                      {{ items }}
                    </li>
                  </ul>
                  <div class="time">
                    <img src="@/assets/images/suggest2.png" />{{
                      item.serviceStartTime
                    }}
                  </div>
                </div>
              </div>
            </div>
          </template>
        </app-page-list>
      </div>
    </div>
    <DxalDetailDialog v-model="detailDialogVisible" :id="detailId" />
  </div>
</template>

<script setup>
import { ref, onMounted, toRefs, computed, watch } from "vue";
import { labelTree } from "@/api/tssj";
import { wtlxCode } from "@/utils/common";
import { pageTypicalApi } from "@/api/rhfx";
import DxalDetailDialog from "./dxalDetailDialog.vue";

import { useChannelChange } from "@/hooks/useChannelChange";
const emit = defineEmits(["ready", "unready"]);
const appPageListRef = ref();
const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  },
  labelTags: {
    type: Array,
    default: () => []
  },
  keyword: {
    type: String,
    default: ""
  },
  text: {
    type: String,
    default: "暂无数据"
  }
});

const tags = [
  {
    key: "serviceStartTime",
    title: "时间"
  }
];

const tagValue = ref({
  key: "serviceStartTime",
  type: "desc"
});

const options = ref([]);
const issueType = ref([]);
const checkedMap = ref({});
const checkedDataMap = ref({});
const { params } = toRefs(props);
const normalLabels = ref([]);
const maxChecked = 5;
const detailDialogVisible = ref(false);
const detailId = ref("");

const checkboxDisabled = computed(() => {
  return Object.keys(checkedDataMap.value).length >= maxChecked;
});

const requestParams = computed(() => {
  const { areaLabel, startTime, endTime, specificDescription } = params.value;
  const issueTypeLabels = issueType.value.map((item) => {
    return {
      code: "issue_type",
      value: item
    };
  });
  return {
    startTime,
    endTime,
    subKey: "",
    specificDescription,
    labels: [areaLabel].concat(normalLabels.value, issueTypeLabels),
    orderKey: tagValue.value.key,
    orderType: tagValue.value.type,
    useChannel: false
  };
});

// const handlePageChange = () => {
//   checkedMap.value = {};
//   checkedDataMap.value = {};
// };

const handleRequested = () => {
  emit("ready");
};

const handleClick = (item) => {
  const id = item.caseId;
  let isChecked = checkedMap.value[id];
  if (!isChecked && checkboxDisabled.value) {
    return;
  }
  if (!isChecked) {
    checkedMap.value[id] = true;
    checkedDataMap.value[id] = item;
  } else {
    checkedMap.value[id] = false;
    delete checkedDataMap.value[id];
  }
};

const handleDetail = (item) => {
  detailId.value = item.caseId;
  detailDialogVisible.value = true;
};

onMounted(async () => {
  const res = await labelTree();
  options.value =
    res.data.find((item) => item.code === wtlxCode)?.children || [];
});

const getSelectedData = () => {
  return Object.values(checkedDataMap.value);
};

useChannelChange(() => {
  appPageListRef.value?.refresh();
});

watch(
  () => props.params,
  () => {
    checkedMap.value = {};
    checkedDataMap.value = {};
    emit("unready");
  },
  {
    deep: true
  }
);

defineExpose({
  getSelectedData
});
</script>

<style lang="scss" scoped>
.intel-questions {
  height: 100%;
  padding: 0 20px 10px 20px;
  display: flex;
  flex-direction: column;
  &-top {
    padding: 20px 10px 10px 10px;
    display: flex;
    align-items: center;
    &-left {
      flex: 1;
    }
    &-right {
      flex-shrink: 0;
    }
  }
  &-list {
    flex: 1;
    overflow: auto;
    .dxal-item {
      display: flex;
      box-shadow: rgba(32, 29, 94, 0.1) 0px 3px 10px 0px;
      margin: 20px 10px;
      padding: 20px;
      border-radius: 5px;
      cursor: pointer;
      &-checkbox {
        width: 34px;
        height: 24px;
        padding-right: 10px;
        width: 34px;
        height: 24px;
        padding-right: 10px;
        :deep(.el-checkbox),
        :deep(.el-checkbox__inner) {
          --el-checkbox-input-width: 24px;
          --el-checkbox-input-height: 24px;
        }
        :deep(.el-checkbox:not(.is-disabled)) {
          .el-checkbox__inner::after {
            width: 6px;
            height: 12px;
            top: 2px;
            left: 9px;
            transform: rotate(45deg) scaleY(1);
          }
          .el-checkbox__input.is-checked .el-checkbox__inner {
            background-color: #3374eb;
            color: #fff;
            border: none;
            &::after {
              border-color: #fff;
              cursor: auto;
            }
          }
        }
      }
      &-right {
        flex: 1;
        background-color: #fff;
        overflow: hidden;
      }
      &-top {
        font-size: 18px;
        color: #1b2337;
        font-weight: bold;
        padding-bottom: 10px;
        display: flex;
        height: 42px;
        line-height: 32px;
        &-title {
          flex: 1;
          overflow: hidden;
        }
        &-type {
          flex-shrink: 0;
          background-color: #e9f1ff;
          color: #3374eb;
          font-size: 16px;
          padding: 0 8px;
          font-weight: normal;
          border-radius: 4px;
          margin-left: 20px;
        }
      }
      &-content {
        font-size: 15px;
        line-height: 30px;
        padding-bottom: 10px;
      }
      &-footer {
        display: flex;
        justify-content: space-between;
        .label {
          display: flex;
          flex-wrap: wrap;
          li {
            color: #3374eb;
            height: 32px;
            border: 1px solid #3374eb;
            border-radius: 15px;
            list-style-type: none;
            padding-left: 0;
            line-height: 30px;
            margin: 4px 10px 4px 0;
            padding: 0 8px;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            display: inline-block;
            max-width: 180px;
            font-size: 15px;
          }
        }
        .time {
          display: flex;
          line-height: 40px;
          align-items: center;
          img {
            width: 16px;
            height: 16px;
            margin-right: 5px;
          }
        }
      }
    }
  }
}
</style>

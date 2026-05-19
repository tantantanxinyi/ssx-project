<template>
  <div class="question-detail-list">
    <app-page-list
      :request-fn="hotQuestionDrillDownApi"
      :request-params="params"
      :text="text"
      @requested="handleRequested"
      ref="listRef"
    >
      <template v-slot="item">
        <div class="question-detail-list-item" :style="style">
          <div
            class="question-detail-list-item-title"
            @click="openQuestionDetail(item.requestId)"
          >
            <span
              v-html="
                highlighted(
                  item.taxpayerDemandSummary,
                  params.specificDescription.split(',')
                )
              "
            ></span>
          </div>
          <div class="question-detail-list-item-content" :style="style2">
            <app-ellipsis mutil :row="2" :title="item.specificDescription">
              <span
                v-html="
                  highlighted(
                    item.specificDescription,
                    params.specificDescription.split(',')
                  )
                "
              ></span>
            </app-ellipsis>
            <div class="question-detail-list-item-footer">
              <ul>
                <li
                  v-for="(item, index) in item.labels"
                  :key="index"
                  :title="item"
                >
                  {{ item }}
                </li>
              </ul>
              <span class="list-label-right">
                <span class="item">
                  <img src="@/assets/images/suggest2.png" />
                  <span>{{ item.serviceStartTime }}</span>
                </span>
              </span>
            </div>
          </div>
        </div></template
      >
    </app-page-list>
    <QuestionDetailDialog v-model="visible" :id="id" />
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import { hotQuestionDrillDownApi } from "@/api/rhfx";
import QuestionDetailDialog from "./questionDetailDialog.vue";
import { useChannelChange } from "@/hooks/useChannelChange";
import { highlighted } from "@/utils";
const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  },
  text: {
    type: String,
    default: "暂无数据"
  },
  type: {
    type: Number,
    default: 0
  }
});

const emit = defineEmits(["requested"]);
const id = ref("");
const visible = ref(false);
const listRef = ref();

const style = computed(() => {
  if (props.type === 0) {
    return {
      margin: "0 10px 40px"
    };
  } else {
    return {
      margin: "0 0 40px"
    };
  }
});

const style2 = computed(() => {
  if (props.type === 0) {
    return {
      boxShadow: "rgba(32, 29, 94, 0.1) 0px 3px 10px 0px"
    };
  }
});

const openQuestionDetail = (requestId) => {
  id.value = requestId;
  visible.value = true;
};

const handleRequested = (data) => {
  emit("requested", data);
};

useChannelChange(() => {
  listRef.value.refresh();
});
</script>

<style lang="scss" scoped>
.question-detail-list {
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.question-detail-list-item {
  border-radius: 5px;
  cursor: pointer;
  &:last-child {
    margin-bottom: 10px;
  }
  &-title {
    font-size: 18px;
    font-weight: bold;
    margin-bottom: 20px;
  }
  &-content {
    padding: 20px;
    font-size: 15px;
    line-height: 30px;
    background-color: #fff;
    border-radius: 8px;
  }
  &-footer {
    display: flex;
    margin-top: 15px;
    display: flex;
    justify-content: space-between;
    ul {
      display: flex;
      justify-content: flex-start;
      flex-wrap: wrap;
      flex: 1;
      li {
        color: #3374eb;
        height: 32px;
        border: 1px solid #3374eb;
        border-radius: 15px;
        list-style-type: none;
        padding-left: 0;
        line-height: 30px;
        margin: 2px 10px 2px 0;
        padding: 0 8px 2px 8px;
        max-width: 105px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        display: inline-block;
      }
      .more {
        cursor: pointer;
      }
    }
    .list-label-right {
      display: flex;
      justify-content: space-around;
      align-items: center;
      font-size: 15px;
      color: #1b2337;
      .item {
        display: flex;
        align-items: center;
        margin-right: 10px;
      }
      img {
        margin-right: 5px;
      }
    }
  }
}
</style>

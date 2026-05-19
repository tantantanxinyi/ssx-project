<template>
  <div class="suggestion-wjh-list">
    <app-page-list
      :request-fn="pageList"
      :request-params="params"
      useScrollbar
      ref="appPageListRef"
      :text="text"
    >
      <template v-slot="item">
        <div class="suggestion-wjh-list-item">
          <div
            class="suggestion-wjh-list-item-title"
            @click="openSuggestDetail(item.id)"
          >
            <app-ellipsis :title="item.title">
              {{ item.title }}
            </app-ellipsis>
          </div>
          <div class="suggestion-wjh-list-item-content">
            <app-ellipsis mutil :row="2" :title="item.content">
              {{ item.content }}
            </app-ellipsis>
            <div class="suggestion-wjh-list-item-footer">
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
                  <span>{{ item.createTime }}</span>
                </span>
              </span>
            </div>
          </div>
        </div>
      </template>
    </app-page-list>
    <detail-dialog v-model="visible" :id="id"></detail-dialog>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { pageList } from "@/api/yjjy";
import DetailDialog from "../opinionSuggestionNew/detailDialog.vue";
import { useChannelChange } from "@/hooks/useChannelChange";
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

const appPageListRef = ref();
const id = ref("");
const visible = ref(false);

const openSuggestDetail = (val) => {
  id.value = val;
  visible.value = true;
};

useChannelChange(() => {
  appPageListRef.value?.refresh();
});
</script>

<style lang="scss" scoped>
.suggestion-wjh-list {
  height: 100%;
  overflow: hidden;
}

.suggestion-wjh-list-item {
  border-radius: 5px;
  margin: 0 10px 40px;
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
    box-shadow: rgba(32, 29, 94, 0.1) 0px 3px 10px 0px;
    padding: 20px;
    font-size: 15px;
    line-height: 30px;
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

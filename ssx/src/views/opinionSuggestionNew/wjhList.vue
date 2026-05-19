<template>
  <div class="h-full overflow-hidden">
    <app-page-list
      ref="appPageListRef"
      :request-fn="pageList"
      :request-params="params"
      @requested="getAllList"
    >
      <template v-slot="item">
        <div class="list">
          <div class="list-title">
            <div class="left" @click="openSuggestDetail(item.id)">
              <p
                class="list-border"
                :title="item.title"
                v-html="highlighted(item.title, params.subKey)"
              ></p>
            </div>
            <!-- <span class="case">
              <span>加入案例库</span>
            </span> -->
          </div>
          <div class="list-main">
            <p>
              <span
                class="list-border multiple-ellipsis"
                :title="item.content"
                >{{ item.content }}</span
              >
            </p>
            <div class="list-label">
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
        </div></template
      >
    </app-page-list>

    <detail-dialog v-model="visible" :id="id"></detail-dialog>
  </div>
</template>

<script setup>
import { toRefs, ref } from "vue";
import { pageList } from "@/api/yjjy";
import { highlighted } from "@/utils";
import DetailDialog from "./detailDialog.vue";

const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  }
});

const { params } = toRefs(props);
const emit = defineEmits(["requested", "getList"]);

const listTotal = ref(0);

const id = ref("");

const openSuggestDetail = (val) => {
  id.value = val;
  visible.value = true;
};

const visible = ref(false);

const getAllList = ({ total }) => {
  listTotal.value = total;
  emit("getList", listTotal.value);
};
</script>

<style lang="scss" scoped>
.list {
  margin-bottom: 20px;
  &:last-child {
    margin-bottom: 0;
  }
  &-title {
    margin-bottom: 20px;
    display: flex;
    justify-content: space-between;
    width: 100%;
    .left {
      flex: 1;
      cursor: pointer;
      overflow: hidden;
      .list-border {
        width: 100%;
        font-size: 18px;
        line-height: 32px;
        font-weight: 700;
        color: #1b2337;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
      }
      img {
        margin-left: 5px;
        width: 23px;
        height: 24px;
      }
    }
    .right {
      flex-shrink: 0;
      font-size: 18px;
      font-weight: 700;
      color: #3374eb;
      text-align: right;
      margin: 0 10px;
    }
    .case {
      height: 32px;
      line-height: 28px;
      text-align: center;
      background: #dde0e5;
      border-radius: 4px;
      padding: 0 10px;
      margin-left: 10px;
      span {
        font-size: 16px;
        font-weight: 400;
        color: #808792;
      }
    }
  }
  &-main {
    background: #ffffff;
    border-radius: 10px;
    padding: 25px;
    font-size: 15px;
    color: #1b2337;
    line-height: 30px;
    .list-label {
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
}

.multiple-ellipsis {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>

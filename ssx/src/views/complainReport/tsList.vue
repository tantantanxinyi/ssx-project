<template>
  <div class="h-full overflow-hidden">
    <app-page-list
      ref="appPageListRef"
      :request-fn="pageList"
      :request-params="params"
      :immediate="false"
      @requested="getAllList"
    >
      <template v-slot="item">
        <div class="list">
          <div class="list-title">
            <div class="left" @click="openSuggestDetail(item.id)">
              <p
                class="list-border"
                :title="item.title"
                v-html="item.title"
              ></p>
            </div>
            <!-- <span
              v-if="!item.typical"
              class="dx-btn jrdx"
              @click="addFavorite(item)"
            >
              加入典型
            </span>
            <span v-else class="dx-btn qxdx" @click="delFavorite(item)">
              取消典型
            </span> -->
          </div>
          <div class="list-main">
            <p>
              <span class="list-border multiple-ellipsis" :title="item.content"
                >诉求内容：{{ item.content }}</span
              >
              <span
                class="list-border multiple-ellipsis"
                :title="item.responseContent"
                style="margin-top: 8px"
                v-if="item.responseContent"
              >
                反馈结果：{{ item.responseContent }}
              </span>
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
        </div>
      </template>
    </app-page-list>
    <ComplainDetailDialog v-model="visible" :id="id" width="1100px" />
  </div>
</template>

<script setup>
import { toRefs, ref } from "vue";
import { pageList } from "@/api/tssj";
// import { saveTypical, delTypical } from "@/api/tssj";
import { ElMessage } from "element-plus";
import ComplainDetailDialog from "./complainDetailDialog.vue";

const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  }
});

const emit = defineEmits(["getList"]);

const { params } = toRefs(props);

const listTotal = ref(0);

const visible = ref(false);

const id = ref("");

const appPageListRef = ref(null);

const openSuggestDetail = (val) => {
  id.value = val;
  visible.value = true;
};

// const addFavorite = (item) => {
//   saveTypical(item.id).then(() => {
//     ElMessage({
//       message: "加入典型成功",
//       type: "success"
//     });
//   });
//   appPageListRef.value.fetchData();
// };

// const delFavorite = (item) => {
//   delTypical(item.id).then(() => {
//     ElMessage({
//       message: "取消典型成功",
//       type: "success"
//     });
//   });
//   appPageListRef.value.fetchData();
// };

const getAllList = ({ total, data }) => {
  listTotal.value = total;
  emit("getList", {
    total: total,
    data: data
  });
};
</script>

<style lang="scss" scoped>
.list {
  margin-bottom: 20px;
  &:last-child {
    margin-bottom: 0;
  }
  &-title {
    margin-bottom: 10px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
    overflow: hidden;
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

    .dx-btn {
      flex-shrink: 0;
      line-height: 32px;
      height: 32px;
      text-align: center;
      border-radius: 4px;
      color: #fff;
      cursor: pointer;
      padding: 0 10px;
    }
    .jrdx {
      background: #3374eb;
    }

    .qxdx {
      background: #abc0e4;
    }
    .case {
      width: 96px;
      height: 32px;
      line-height: 28px;
      text-align: center;
      background: #dde0e5;
      border-radius: 4px;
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

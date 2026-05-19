<template>
  <div class="h-full overflow-hidden">
    <app-page-list
      ref="appPageListRef"
      :request-fn="pageGroup"
      :request-params="params"
      @requested="getAllList"
    >
      <template v-slot="item">
        <div class="main-title-sup" @click="toDetail(item)">
          <span class="main-sup-title" :title="item.commonTitle">{{
            item.commonTitle
          }}</span>
          <!-- <div class="case">
            <span>加入案例库</span>
          </div> -->
        </div>
        <div class="main-title">
          <p class="main-text" :title="item.content">
            {{ item.content }}
          </p>
          <p class="list-label">
            <data-overview :data="item" :default-props="defaultPropsBtn" />
            <span class="grey" :title="item.clusterText">{{
              item.clusterText
            }}</span>
          </p>
        </div>
      </template>
    </app-page-list>
  </div>
</template>

<script setup>
import { toRefs, ref } from "vue";
import { pageGroup } from "@/api/yjjy";
import dataOverview from "./dataOverview.vue";
import { useRouter } from "vue-router";
import { label_common_title } from "@/utils/common";
import { aesEncrypt } from "@/utils/safety.js";

const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  }
});

const router = useRouter();

const { params } = toRefs(props);
const emit = defineEmits(["getList"]);

const defaultPropsBtn = { sql: "count", bhl: "ringValue", jjl: "solveRatio" };

const toDetail = (item) => {
  const data = {
    startTime: params.value.startTime,
    endTime: params.value.endTime,
    labels: [
      ...params.value.labels,
      {
        code: label_common_title,
        value: item.commonTitle
      }
    ]
  };

  const contents = {
    suggestions: item.suggestions,
    content: item.content,
    commonTitle: item.commonTitle
  };
  const q = aesEncrypt(JSON.stringify(data));
  const c = aesEncrypt(JSON.stringify(contents));
  router.push(`suggestGroupDetail?data=${q}&content=${c}`);
};

const listTotal = ref(0);

const getAllList = ({ total }) => {
  listTotal.value = total;
  emit("getList", listTotal.value);
};
</script>

<style lang="scss" scoped>
.main-title {
  width: 100%;
  padding: 25px 25px 10px 25px;
  margin-bottom: 10px;
  background: #ffffff;
  border-radius: 10px;
  .main-text {
    line-height: 26px;
    overflow: hidden;
    display: -webkit-box;
    font-size: 15px;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    text-overflow: ellipsis;
  }
  .grey {
    flex: 1;
    font-size: 15px;
    color: #808792;
    text-align: right;
    line-height: 50px;
    width: 100%;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .list-label {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
}
.main-title-sup {
  font-size: 18px;
  font-weight: 700;
  color: #1b2337;
  margin-bottom: 4px;
  padding: 8px 0;
  display: flex;
  align-items: center;
  cursor: pointer;
  .el-button {
    font-size: 16px;
    color: #1b2337;
  }
  .main-sup-title {
    flex: 1;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .case {
    height: 32px;
    display: inline-block;
    line-height: 28px;
    text-align: center;
    background: #dde0e5;
    border-radius: 4px;
    padding: 0 10px;
    span {
      font-size: 16px;
      font-weight: 400;
      color: #808792;
    }
  }
}
</style>

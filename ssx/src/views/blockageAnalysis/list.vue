<template>
  <div class="blockage">
    <app-page-list
      ref="appPageListRef"
      :useScrollbar="useScrollbar"
      :request-fn="pageListApi"
      :request-params="params"
      :text="text"
      @requested="getAllList"
    >
      <template v-slot="item">
        <div class="blockage-list">
          <div class="blockage-list-core block-shadow">
            <div class="blockage-list-left">
              <div class="blockage-list-title" :title="item.title">
                <span v-html="highlighted(item.title, params.subKey)"></span>
              </div>
              <div class="blockage-list-small-title" :title="item.subTitle">
                {{ item.subTitle }}
              </div>
              <div class="blockage-list-content">
                <div class="blockage-list-question">
                  <img
                    class="blockage-list-img"
                    src="@/assets/images/questionMark.png"
                  />
                  <span>引发诉求问题：</span>
                </div>
                <div class="blockage-list-answer">
                  <p v-for="(items, idx) in item.questionList" :key="idx">
                    {{ idx + 1 + "." + items.title }}
                  </p>
                </div>
              </div>
              <app-analysis-btns
                :data="item"
                key1="count"
                key2="countRingValue"
                :showKey3="false"
                align="left"
              />
            </div>
            <div v-if="useDetail" class="blockage-list-right">
              <span
                class="blockage-details-button"
                @click="handleDetails(item)"
              >
                查看详情
              </span>
            </div>
          </div>
        </div>
      </template>
    </app-page-list>
  </div>
</template>

<script setup>
import { watch } from "vue";
import { pageListApi } from "@/api/ddfx";
import { highlighted } from "@/utils";
import { toRefs, ref } from "vue";
import { useRouter } from "vue-router";
import { aesEncrypt } from "@/utils/safety.js";
import { cloneDeep } from "lodash";

import { useChannelChange } from "@/hooks/useChannelChange";
const router = useRouter();
const emit = defineEmits(["requested", "getList", "ready", "unready"]);
const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  },
  useScrollbar: {
    type: Boolean,
    default: false
  },
  useDetail: {
    type: Boolean,
    default: true
  },
  text: {
    type: String,
    default: "暂无数据"
  },
  areaParams: {
    type: Object,
    default: () => {}
  }
});
const { params, useScrollbar, areaParams } = toRefs(props);
const appPageListRef = ref();

const handleDetails = (item) => {
  let param = cloneDeep(params.value);
  param.title = item.title;
  const p = aesEncrypt(JSON.stringify(param));
  const area = aesEncrypt(JSON.stringify(areaParams.value));
  const d = aesEncrypt(
    JSON.stringify({
      subTitle: item.subTitle,
      title: item.title,
      count: item.count,
      countRingValue: item.countRingValue,
      personCount: item.personCount,
      personRingValue: item.personRingValue
    })
  );
  router.push({
    name: "BlockageDetail",
    query: {
      queryData: p,
      data: d,
      area: area
    }
  });
};

const getAllList = ({ total, data }) => {
  emit("getList", {
    total: total,
    data: data
  });
  emit("ready");
};

watch(
  () => props.params,
  () => {
    emit("unready");
  },
  {
    deep: true
  }
);

useChannelChange(() => {
  appPageListRef.value?.refresh();
});
</script>
<style scoped>
@import "@/assets/style/blockage.css";
</style>

<template>
  <div class="file-analysis">
    <div v-if="params.mainTitle">
      <h1>{{ params.mainTitle }}</h1>
      <SmallInfo :data="params.measuresName" title="政策举措" />
      <ul>
        <li>
          <p v-html="fileContent"></p>
        </li>
        <li class="flex">
          <p class="znsc">
            <i></i>
            智能生成
          </p>
          <p class="ml-6" v-if="params.fileUrl">
            <el-link
              :underline="false"
              type="primary"
              :href="params.fileUrl"
              target="_blank"
              >查看政策原文</el-link
            >
          </p>
        </li>
        <li></li>
      </ul>
    </div>
    <app-empty v-else />
  </div>
</template>
<script setup>
import { computed } from "vue";
import SmallInfo from "./smallInfo.vue";
const props = defineProps({
  params: {
    type: Object,
    required: true
  }
});

const fileContent = computed(() => {
  if (!props.params.fileContent) {
    return "";
  }
  return props.params.fileContent.replace(/\n/g, "</br>");
});
</script>
<style scoped lang="scss">
.file-analysis {
  height: 100%;
  overflow: auto;
  h1 {
    font-size: 24px;
    color: #1b2337;
    line-height: 33px;
    margin-bottom: 15px;
  }

  ul {
    padding-top: 30px;
    padding-left: 28px;
  }
  li {
    list-style: none;
    margin-bottom: 26px;
    h2 {
      font-size: 18px;
      color: #1b2337;
      line-height: 25px;
      margin-bottom: 13px;
    }
    p {
      font-size: 15px;
      color: #1b2337;
      line-height: 26px;
      :deep(strong) {
        font-weight: bold;
        font-size: 18px;
        line-height: 40px;
      }
      :deep(p) {
        font-size: 15px;
        text-indent: 2em;
      }
    }

    .znsc {
      font-size: 16px;
      font-weight: Medium;
      color: #3374eb;
      line-height: 24px;
      display: flex;
      align-items: center;
      i {
        display: inline-block;
        width: 21px;
        height: 24px;
        background: url("@/assets/images/znsc.png");
        background-size: 100% 100%;
        margin-right: 7px;
      }
    }
  }
}
:deep(.el-link) {
  font-size: 16px;
}
</style>

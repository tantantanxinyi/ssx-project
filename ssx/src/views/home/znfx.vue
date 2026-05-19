<template>
  <app-panel title="快速分析" class="mb-[30px]" use-bold-title>
    <div
      class="input-area rounded-[20px] p-[12px] border border-[#C6D4ED] border-solid"
    >
      <el-input
        type="textarea"
        :rows="5"
        resize="none"
        v-model="keyword"
        placeholder="请输入您想查询的诉求主题或关键词"
        @keydown.enter="handleSearchByEnter"
      />
      <div class="flex justify-between">
        <div class="input-type">
          <el-button
            size="large"
            :class="activeInputTypeCls(0)"
            @click="setCurrentInputType(0)"
            :disabled="!hasMenuPerm(moduleList.ksfx.rdbz.self)"
            ><img src="@/assets/images/home/type1.png" />热点捕捉</el-button
          >
          <el-button
            size="large"
            :disabled="!hasMenuPerm(moduleList.ksfx.ssjl.self)"
            :class="activeInputTypeCls(1)"
            @click="setCurrentInputType(1)"
            ><img
              src="@/assets/images/home/type2.png"
            />实时聚类（beta）</el-button
          >
          <el-button
            size="large"
            :disabled="!hasMenuPerm(moduleList.ksfx.zscx)"
            :class="activeInputTypeCls(2)"
            @click="setCurrentInputType(2)"
            ><img src="@/assets/images/home/type4.png" />知识查询</el-button
          >

          <el-button
            size="large"
            style="margin-left: 12px"
            :disabled="!hasMenuPerm(moduleList.ksfx.zcwd)"
            :class="activeInputTypeCls(3)"
            @click="setCurrentInputType(3)"
            ><img src="@/assets/images/home/type3.png" />政策搜索
          </el-button>
        </div>
        <img
          src="@/assets/images/home/top.png"
          @click="handleSearch"
          class="search-btn"
          :class="{ 'is-disabled': isDisabledButton() }"
        />
      </div>
    </div>
  </app-panel>
</template>

<script setup>
import { ref, computed, onActivated } from "vue";
import { useRouter } from "vue-router";
import { saveTracking, handleOpenThird, moduleList } from "@/utils";
import { useStore } from "vuex";
import { historySave } from "@/api/rdbz";
import { hasMenuPerm } from "@/utils/perm";

const store = useStore();
const router = useRouter();
const currentInputType = ref(0);
const keyword = ref("");
const thinkingType = ref("fast");
const codeMap = {
  0: moduleList.ksfx.rdbz.self,
  1: moduleList.ksfx.ssjl.self,
  2: moduleList.ksfx.zscx,
  3: moduleList.ksfx.zcwd
};
const activeInputTypeCls = computed(() => {
  return (type) => {
    return type === currentInputType.value ? "active" : "";
  };
});

const handleSearchByEnter = (e) => {
  if (e.keyCode === 13) {
    if (isDisabledButton()) {
      return;
    }
    e.preventDefault();
    handleSearch();
  }
};

const setCurrentInputType = (type) => {
  currentInputType.value = type;
};

const isDisabledButton = () => {
  return !hasMenuPerm(codeMap[currentInputType.value]);
};

const handleSearch = async () => {
  if (isDisabledButton()) {
    return;
  }
  if (keyword.value) {
    if (currentInputType.value === 0) {
      saveTracking(moduleList.ksfx.rdbz.self);
      historySave(1, keyword.value);
      router.push({
        path: "/entryQuery",
        query: {
          keyword: keyword.value
        }
      });
    } else if (currentInputType.value === 1) {
      saveTracking(moduleList.ksfx.ssjl.self);
      router.push({
        path: "/clustering",
        query: {
          keyword: keyword.value
        }
      });
    } else if (currentInputType.value === 2) {
      const qa = store.state.user.urls.qa;
      let url = qa;
      if (qa.indexOf("?") === -1) {
        url += `?question=${keyword.value}`;
      } else {
        url += `&question=${keyword.value}`;
      }
      saveTracking(moduleList.ksfx.zscx);
      handleOpenThird(url);
      keyword.value = "";
    } else if (currentInputType.value === 3) {
      saveTracking(moduleList.ksfx.zcwd);
      handleOpenThird(
        `/ssx/qa?keyword=${keyword.value}&thinkingType=${thinkingType.value}`
      );
      keyword.value = "";
    }
  }
};

onActivated(() => {
  keyword.value = "";
});
</script>

<style lang="scss" scoped>
.input-area {
  transition: all 0.2s;
  --el-font-size-base: 16px;
  :deep(.el-textarea__inner) {
    box-shadow: none;
  }
  &:focus-within {
    border-color: #409eff;
    box-shadow: 0px 0px 3px 0px #3374eb;
  }
}
.input-type {
  :deep(.el-button) {
    --el-button-size: 38px;
    --el-border-radius-base: 12px;
    padding: 11px 15px;
    img {
      height: 18px;
      margin-right: 4px;
    }
    &:not(.is-disabled).active {
      color: var(--el-button-hover-text-color);
      border-color: var(--el-button-hover-border-color);
      background-color: var(--el-button-hover-bg-color);
      outline: 0;
    }
    &.is-disabled {
      img {
        filter: grayscale(100%);
        opacity: 0.5;
      }
    }
  }
}

.search-btn {
  width: 38px;
  height: 38px;
  cursor: pointer;
  transition: all 0.2s;
  border-radius: 50%;
  &:not(.is-disabled):hover {
    opacity: 0.9;
    box-shadow: 0px 0px 6px 0px #3374eb;
  }
  &.is-disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
}
</style>

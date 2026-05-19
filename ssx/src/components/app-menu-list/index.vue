<template>
  <app-left-panel>
    <div
      class="menu"
      :class="{
        'is-collapse-menu': isCollapse,
        'small-padding': useActBeforeComplaintMenu
      }"
    >
      <el-menu
        :default-active="defaultActive"
        :collapse="isCollapse"
        :collapse-transition="false"
        @open="handleOpen"
        @close="handleClose"
      >
        <el-menu-item
          v-for="item in menuList"
          :key="item.path"
          :index="item.path"
          :disabled="item.disabled"
          @click="goUrl(item.path)"
        >
          <span v-if="item.icon"
            ><i class="iconfont" :class="item.icon"
          /></span>
          <span v-if="item.img" class="img">
            <img :src="item.img[0]" class="normal" />
            <img :src="item.img[1]" class="hover" />
          </span>
          <template #title>
            <div style="margin-left: 4px">
              {{ item.name }}
            </div>
          </template>
        </el-menu-item>
      </el-menu>
      <div class="collapse-btn">
        <el-icon @click="isCollapse = !isCollapse">
          <ArrowLeftBold v-show="!isCollapse" />
          <ArrowRightBold v-show="isCollapse" />
        </el-icon>
      </div>
    </div>
  </app-left-panel>
</template>

<script setup>
import { computed, ref, toRefs, watch } from "vue";
import { useRouter, useRoute } from "vue-router";
import { useLogin } from "@/utils";
import { menu1_default, menu2_default, getUserMenu } from "@/utils/menu";

const props = defineProps({
  collapse: {
    type: Boolean,
    default: false
  },
  useBlockageAnalysisMenu: {
    type: Boolean,
    default: false
  },
  useActBeforeComplaintMenu: {
    type: Boolean,
    default: false
  }
});

const emits = defineEmits(["open", "close"]);

const route = useRoute();
const { collapse } = toRefs(props);

const isCollapse = ref(collapse.value);
const router = useRouter();

/**菜单列表 TODO:对比分析 标签分析 个体分析path 自行开发放入 */
const menuList1 = ref(menu1_default);

// const menuList2 = ref([
//   {
//     name: "热点研判",
//     path: "/hotspotAnalysis",
//     img: [rdypImage, rdypImageHover]
//   },
//   {
//     name: "堵点异动",
//     path: "/blockTransaction",
//     img: [ddydImage, ddydImageHover]
//   },
//   {
//     name: "政策变动",
//     path: "/policeChanges",
//     img: [zcbdImage, zcbdImageHover]
//   }
// ]);

const menuList2 = ref(menu2_default);

const menuList = computed(() => {
  let list = [];
  if (props.useBlockageAnalysisMenu) {
    list = useLogin() ? getUserMenu(menuList1.value) : menuList1.value;
  }
  if (props.useActBeforeComplaintMenu) {
    list = useLogin() ? getUserMenu(menuList2.value) : menuList2.value;
  }
  return list;
});

const defaultActive = computed(() => {
  //智能质检的 首页和二级页面 都要高亮菜单
  const specialMenuMap = {
    "/peopleReview": "/qualityTesting",
    "/seats": "/qualityTesting",
    "/policeChangesDetail": "/policeChanges",
    "/wsxb/judgement": "/wsxb/policy",
    "/wsxb/history/detail": "/wsxb/history",
    "/wsxb/history/prejudge": "/wsxb/history",
    "/wsxb/history/report": "/wsxb/history",
    "/wsxb/policy/detail": "/wsxb/policy",
    "/wsxb/policy/prejudge": "/wsxb/policy",
    "/wsxb/policy/report": "/wsxb/policy"
  };
  const path = route.path;
  if (specialMenuMap[path]) {
    return specialMenuMap[path];
  }

  return path;
});

const handleOpen = (key, keyPath) => {
  emits("open", key, keyPath);
};

const handleClose = (key, keyPath) => {
  emits("close", key, keyPath);
};

/**
 * 跳转对应的路由
 * @param path
 */
const goUrl = (path) => {
  router.push({ path: path });
};

watch(
  collapse,
  () => {
    isCollapse.value = collapse.value;
  },
  {
    immediate: true
  }
);
</script>

<style lang="scss" scoped>
.menu {
  width: 200px;
  height: 100%;
  position: relative;
  padding: 0 16px;
  transition: all 0.2s;
  &.is-collapse-menu {
    padding: 0;
    width: auto;
    .collapse-btn {
      right: 10px;
    }
  }
  &.small-padding {
    .el-menu .el-menu-item {
      padding-left: 10px;
    }
  }
  .el-menu {
    border-right: none;
    background-color: transparent;

    .menu-item {
      width: 100%;
      display: flex;
      align-items: center;
    }
    --el-menu-base-level-padding: 10px;
    &.el-menu--collapse {
      --el-menu-base-level-padding: 12px;
    }
    .el-menu-item {
      font-size: 18px;
      margin-bottom: 16px;
      border-radius: 10px;
      height: 48px;
      line-height: 48px;
      padding-left: 30px;

      .iconfont {
        font-size: 18px;
        color: #6e7d93;
      }
      .icon-small {
        font-size: 16px;
      }
      .icon-big {
        font-size: 22px;
      }
      &:hover:not(.is-disabled),
      &.is-active {
        background-color: #3374eb;
        color: #fff;
        .iconfont {
          color: #fff;
        }
        .img {
          .normal {
            display: none;
          }
          .hover {
            display: block;
          }
        }
      }
      .img {
        img {
          vertical-align: middle;
          width: 22px;
          height: auto;
        }
        .hover {
          display: none;
        }
      }
    }
  }
  .collapse-btn {
    cursor: pointer;
    position: absolute;
    right: 0px;
    bottom: 0px;
    z-index: 99;
    border-radius: 50%;
    color: #3374eb;
    width: 30px;
    height: 30px;
    border: 3px solid #3374eb;
    text-align: center;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s;
    .el-icon {
      font-size: 20px;
      font-weight: normal;
    }
    &:hover {
      opacity: 0.8;
    }
  }
}

:deep(.el-menu-item .el-menu-tooltip__trigger) {
  justify-content: center;
  width: 100%;
}
</style>

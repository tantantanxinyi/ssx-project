<template>
  <div class="prejudge-top bg-white rounded-xl">
    <div
      class="prejudge-top-edit-btn"
      @click="handleEdit"
      :class="{ disabled: loading }"
    >
      <i></i>
    </div>
    <div class="font-bold text-lg">
      将诉人群预判
      <el-tooltip :content="tooltipContent" placement="top">
        <img
          src="@/assets/images/info.png"
          alt=""
          width="18"
          height="18"
          class="ml-1 align-[-3px]"
        />
      </el-tooltip>
      <span v-if="!loading" class="ml-2">{{ total.toFormat() }}人</span>
    </div>
    <app-loading v-if="loading"></app-loading>
    <template v-else>
      <div
        class="prejudge-top-content flex flex-row flex-wrap"
        v-if="list.length > 0"
      >
        <div
          v-for="(item, index) in list"
          :key="index"
          class="prejudge-top-content-item flex flex-row"
          :title="getTitle(item)"
        >
          <img :src="loadImage(item.code)" />
          <div class="text flex flex-1 flex-col justify-between">
            <div class="desc flex-1">{{ item.labelDescr }}</div>
            <div class="content flex-1">
              {{ item.values[0] }}
            </div>
            <div class="content flex-1">
              {{ (item.list[0].count || 0).toFormat() }}人
            </div>
            <div class="flex-1" v-if="item.values.length > 1">...</div>
          </div>
        </div>
      </div>
      <div v-else class="flex w-full h-[200px] justify-center items-center">
        <app-empty />
      </div>
    </template>

    <PrejudgeEditDialog
      v-model="visible"
      :data="editData"
      @update-data="handleUpdateData"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import PrejudgeEditDialog from "./prejudgeEditDialog.vue";
import { cloneDeep } from "lodash";

const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  },
  total: {
    type: Number,
    default: 0
  },
  demand: {
    type: Array,
    default: () => []
  },
  loading: {
    type: Boolean,
    default: false
  },
  type: {
    type: Number,
    default: 0 // 0 历史   1政策
  }
});
const data = ref([]);
const editData = ref([]);
const visible = ref(false);
const emit = defineEmits(["requested", "update"]);
const loadImage = (image) => {
  return new URL(
    `../../../assets/images/prejudge/${image}.png`,
    import.meta.url
  ).href;
};

const tooltipContent = computed(() => {
  if (props.type === 0) {
    return "可能咨询相同诉求的纳税服务对象群体。按单个标签和标签组合分别统计人群数量，先基于单个标签下的多个值之间取并集，再按多个标签之间取交集得到最终人群数";
  } else {
    return "需进一步咨询事项的纳税服务对象群体。按单个标签和标签组合分别统计人群数量，先基于单个标签下的多个值之间取并集，再按多个标签之间取交集得到最终人群数";
  }
});

const list = computed(() => {
  return data.value.filter((item) => {
    return item.values.length;
  });
});

const handleEdit = () => {
  if (!props.loading) {
    visible.value = true;
  }
};

const getTitle = ({ list }) => {
  let title = "";
  if (list && list.length) {
    list.forEach((item) => {
      title += `${item.name}：${(item.countInt || 0).toFormat()}人\n`;
    });
  }
  return title;
};

const handleUpdateData = (val) => {
  editData.value = val;
  data.value = cloneDeep(editData.value);
  visible.value = false;
  emit("update", data.value, editData.value);
};

const setData = () => {
  data.value = props.demand.map((item) => {
    return {
      ...item,
      value: item.value ? item.value : "",
      values: item.value ? item.value.split(",") : []
    };
  });
  editData.value = cloneDeep(data.value);
  emit("requested", data.value, editData.value);
};

watch(
  () => props.demand,
  (newVal) => {
    if (newVal.length) {
      setData();
    }
  },
  {
    immediate: true
  }
);
</script>

<style lang="scss" scoped>
.prejudge-top {
  position: relative;
  padding-top: 24px;
  padding-left: 24px;
  padding-right: 24px;
  padding-bottom: 4px;
  &-edit-btn {
    width: 66px;
    height: 45px;
    background: #d8e6ff;
    border-radius: 0px 15px 0px 15px;
    position: absolute;
    top: 0;
    right: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    &.disabled {
      background: #d8e6ff;
      cursor: not-allowed;
    }
    &:hover {
      background: #c5d8f7;
    }
    i {
      display: block;
      width: 23px;
      height: 23px;
      background: url("@/assets/images/edit2.png") no-repeat center center;
      background-size: 100% 100%;
    }
  }
  &-content {
    padding: 10px;
    &-item {
      padding: 20px 10px 20px 0;
      width: 16.66%;
      height: 120px;
      display: flex;
      align-items: center;
      img {
        width: 60px;
        height: 60px;
        flex-shrink: 0;
      }
      .text {
        margin-left: 12px;
        line-height: 1.2;
        overflow: hidden;
        .desc {
          font-size: 14px;
          color: #808792;
          overflow: hidden;
          white-space: nowrap;
          text-overflow: ellipsis;
        }
        .content {
          font-size: 16px;
          overflow: hidden;
          white-space: nowrap;
          text-overflow: ellipsis;
        }
      }
    }
  }
}

@media screen and (max-width: 1600px) {
  .prejudge-top-content-item {
    width: 25%;
  }
}
</style>

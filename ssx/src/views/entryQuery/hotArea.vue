<template>
  <app-panel title="热点诉求分布" :empty="isEmpty" :loading="loading">
    <template #top-right>
      <span class="region">{{ region }}</span>
    </template>
    <div class="hot-area">
      <div class="item">
        <div class="title">
          诉求量<el-tooltip
            class="box-item"
            effect="light"
            content="本地区各单位当前问题诉求量排名TOP5"
            placement="right"
          >
            <el-icon><QuestionFilled /></el-icon>
          </el-tooltip>
        </div>
        <div class="ml-[-8px]">
          <app-track-bar
            :data="sqlList"
            name-key="name"
            count-key="countInt"
            width-key="ratio"
          />
        </div>
      </div>
      <div class="item">
        <div class="title">
          诉求占比<el-tooltip
            class="box-item"
            effect="light"
            content="（各单位当前问题对应诉求量/本地区当前问题诉求总量）* 100%"
            placement="right"
          >
            <el-icon><QuestionFilled /></el-icon>
          </el-tooltip>
        </div>
        <div class="ml-[-8px]">
          <app-track-bar
            :data="sqlList"
            name-key="name"
            count-key="ratio"
            width-key="ratio"
          />
        </div>
      </div>
      <div class="item">
        <div class="title">
          诉求强度<el-tooltip
            class="box-item"
            effect="light"
            content="（各单位当前问题对应诉求量/各单位管户数）* 10000 ‱"
            placement="right"
          >
            <el-icon><QuestionFilled /></el-icon>
          </el-tooltip>
        </div>
        <div class="ml-[-8px]">
          <app-track-bar
            :data="sqqdList"
            name-key="name"
            count-key="count"
            width-key="ratio"
          />
        </div>
      </div>
    </div>
  </app-panel>
</template>

<script setup>
import { computed, onMounted, toRefs, ref } from "vue";
import { getRegionGroupType, wtfxSqlDy, wtfxSqqd } from "@/api/wtfx";

const props = defineProps({
  region: {
    type: String,
    default: ""
  },
  params: {
    type: Object,
    default: () => {}
  }
});

const { params } = toRefs(props);
const emit = defineEmits(["requested"]);

const sqlList = ref([]);
const sqqdList = ref([]);
const loading = ref(false);

const region = computed(() => {
  return getRegionGroupType(props.region);
});

const isEmpty = computed(() => {
  return sqlList.value.length === 0 && sqqdList.value.length === 0;
});

const fetchData = async () => {
  loading.value = true;
  try {
    const sqlRes = await wtfxSqlDy(params.value);
    const sqqdRes = await wtfxSqqd(params.value);
    sqlList.value = (sqlRes.data || []).slice(0, 5);
    sqqdList.value = (sqqdRes.data || []).slice(0, 5);
    emit("requested", sqlList.value, sqqdList.value);
  } catch (error) {
    console.log(error);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchData();
});
</script>

<style lang="scss" scoped>
.region {
  font-size: 14px;
  color: #3374eb;
  line-height: 24px;
}
.hot-area {
  border-radius: 20px;
  background-color: #fff;
  padding: 15px 15px;
  display: flex;
  .item {
    flex: 1;
    .title {
      display: flex;
      align-items: center;
      font-size: 14px;
      .el-icon {
        color: rgb(255, 165, 0);
        margin-left: 5px;
      }
    }
  }
}
</style>

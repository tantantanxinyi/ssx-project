<template>
  <app-panel
    :title="panelTitle"
    :use-bg="false"
    ref="panelRef"
    @resize="handleResize"
  >
    <template #top-right>
      <el-radio-group v-model="active" size="small" class="custom-radio-group">
        <el-radio-button label="0">按占比</el-radio-button>
        <el-radio-button label="1">按数量</el-radio-button>
      </el-radio-group>
    </template>
    <div class="label-map-content" :style="style">
      <div class="label-map-content-list">
        <div
          v-for="(list, index) in result.slice(0, 6)"
          :key="index"
          class="list"
        >
          <app-loading v-if="reloadingStates[index]"></app-loading>
          <template v-else>
            <div v-for="(item, index2) in list" :key="index2" class="item">
              <div class="name ellipsis" :title="item.name">
                {{ item.name }}
              </div>
              <div class="ratio" v-if="active === '0'">{{ item.ratio }}</div>
              <div class="ratio" v-else>{{ item.count }}</div>
            </div>
          </template>
        </div>
      </div>
      <div class="label-map-background">
        <img src="@/assets/images/atlas-bg.png" v-if="props.type === 'zcfx'" />
        <img
          src="@/assets/images/atlas_bg_1.png"
          v-if="props.type !== 'zcfx'"
        />
        <div class="title">{{ title }}</div>
      </div>
      <div class="label-map-content-list">
        <div v-for="(list, index) in result.slice(6)" :key="index" class="list">
          <app-loading v-if="reloadingStates[index + 6]"></app-loading>
          <template v-else>
            <div v-for="(item, index2) in list" :key="index2" class="item">
              <div class="name ellipsis" :title="item.name">
                {{ item.name }}
              </div>
              <div class="ratio" v-if="active === '0'">{{ item.ratio }}</div>
              <div class="ratio" v-else>{{ item.count }}</div>
            </div>
          </template>
        </div>
      </div>
    </div>
  </app-panel>
</template>

<script setup>
import { ref, onMounted, toRefs, computed, nextTick } from "vue";
import {
  bqtpHy,
  bqtpYwsx,
  bqtpYwcj,
  bqtpSfzl,
  bqtpZcjc,
  bqtpZczt,
  bqtpSflx,
  bqtpZtlx,
  bqtpQyhx,
  bqtpXydj,
  bqtpBsjd,
  bqtpJglx
} from "@/api/wtfx";
import { getLabelAtlas } from "@/api/zcfx";
const props = defineProps({
  title: {
    type: String,
    required: true
  },
  params: {
    type: Object,
    default: () => {}
  },
  type: {
    type: String,
    default: ""
  }
});

const emit = defineEmits(["requested"]);
const { params } = toRefs(props);
const panelRef = ref();
const active = ref("0");
const reloadingStates = ref(Array(12).fill(false));
const panelTitle = computed(() => {
  //政策分析 不要标题
  if (props.type !== "zcfx") {
    return "标签图谱";
  }
  return "";
});

let requestFns = [
  bqtpHy,
  bqtpYwsx,
  bqtpYwcj,
  bqtpSfzl,
  bqtpZcjc,
  bqtpZczt,
  bqtpSflx,
  bqtpZtlx,
  bqtpQyhx,
  bqtpXydj,
  bqtpBsjd,
  bqtpJglx
];
const result = ref(new Array(requestFns.length));
const scale = ref(1);

const style = computed(() => {
  return {
    transform: `scale(${scale.value})`
  };
});

const fetchBatch = async () => {
  reloadingStates.value.fill(true);
  for (let t = 0; t < requestFns.length; t++) {
    let res = await requestFns[t](params.value);
    reloadingStates.value[t] = false;
    if (t < 6) {
      result.value[t] = (res.data || []).slice(0, 5);
    } else {
      result.value[t] = (res.data || []).slice(0, 6);
    }
  }
  emit("requested", result.value);
};
const fetchCzfx = async () => {
  reloadingStates.value.fill(true);
  getLabelAtlas(params.value).then((res) => {
    const { data, code } = res;
    reloadingStates.value.fill(false);
    if (code === 0) {
      const {
        industryCategory,
        businessItem,
        taxType,
        creditLevel,
        handleTaxChannel,
        appealPeopleIdentity,
        handleTaxStage,
        marketType,
        companyType,
        businessScenario,
        departmentLine,
        taxServiceAgencyType
      } = data;
      result.value = [
        industryCategory.slice(0, 5),
        businessItem.slice(0, 5),
        businessScenario.slice(0, 5),
        taxType.slice(0, 5),
        handleTaxChannel.slice(0, 5),
        departmentLine.slice(0, 5),

        appealPeopleIdentity,
        marketType.slice(0, 5),
        companyType,
        creditLevel,
        handleTaxStage,
        taxServiceAgencyType.slice(0, 5)
      ];
      emit("requested", result.value);
    }
  });
};

const handleResize = async (width = panelRef.value.getWidth()) => {
  let base = 920;
  if (base > width) {
    scale.value = width / base;
  } else {
    scale.value = 1;
  }
};

onMounted(() => {
  handleResize();
  if (props.type === "zcfx") {
    fetchCzfx();
  } else {
    fetchBatch();
  }
});

defineExpose({
  handleResize
});
</script>

<style lang="scss" scoped>
.label-map-content {
  width: 920px;
  //给一个极小值  保证scale 缩小后 不占用更多的空间
  height: 200px;
  margin: 0 auto;
  transform-origin: 0 0;
  .label-map-background {
    position: relative;
    margin: 20px auto 10px;
    width: 100%;
    img {
      width: 880px;
      margin: 0 auto;
      display: block;
    }
    .title {
      width: 96%;
      height: 70px;
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      position: absolute;
      top: 46%;
      left: 3%;
      font-size: 26px;
      color: #3374eb;
      font-weight: 600;
    }
  }
  .label-map-content-list {
    height: 210px;
    display: flex;
    .list {
      height: 210px;
      flex: 1;
      background-image: linear-gradient(to bottom, #e1eefb, #eaf7fc);
      color: #333;
      border: 1px solid #97bbf4;
      border-radius: 5px;
      padding: 10px;
      font-size: 14px;
      margin-left: 20px;
      overflow: hidden;
      &:first-child {
        margin-left: 0;
      }
      .item {
        display: flex;
        height: 26px;
        line-height: 26px;
        .name {
          flex: 1;
        }
        .ratio {
          flex-shrink: 0;
          color: #3374eb;
        }
      }
    }
  }
}
</style>

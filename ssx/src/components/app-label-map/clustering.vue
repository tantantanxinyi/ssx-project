<template>
  <app-panel :title="panelTitle" :use-bg="false" ref="panelRef">
    <template #top-right>
      <el-radio-group v-model="active" size="small" class="custom-radio-group">
        <el-radio-button label="0">按占比</el-radio-button>
        <el-radio-button label="1">按数量</el-radio-button>
      </el-radio-group>
    </template>
    <app-clustering-map
      :data="result"
      ref="clusteringMapRef"
      :loading="loading"
      :title="title"
      :data-type="active"
      :type="0"
      :height="height"
    />
  </app-panel>
</template>

<script setup>
import { ref, onMounted, toRefs, computed } from "vue";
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
  },
  height: {
    type: Number,
    default: 600
  }
});
const emit = defineEmits(["requested"]);

const { params } = toRefs(props);
const panelRef = ref();
const active = ref("0");
const loading = ref(false);
const panelTitle = computed(() => {
  //政策分析 不要标题
  if (props.type !== "zcfx") {
    return "标签图谱";
  }
  return "";
});

let requestFns = [
  {
    name: "行业<br/>大类",
    fn: bqtpHy
  },
  {
    name: "业务<br/>事项",
    fn: bqtpYwsx
  },
  {
    name: "业务<br/>场景",
    fn: bqtpYwcj
  },
  {
    name: "税费<br/>种类",
    fn: bqtpSfzl
  },
  {
    name: "政策<br/>举措",
    fn: bqtpZcjc
  },
  {
    name: "政策<br/>专题",
    fn: bqtpZczt
  },
  {
    name: "诉求人<br/>身份",
    fn: bqtpSflx
  },
  {
    name: "市场主体类型",
    fn: bqtpZtlx
  },
  {
    name: "企业<br/>类型",
    fn: bqtpQyhx
  },
  {
    name: "信用<br/>等级",
    fn: bqtpXydj
  },
  {
    name: "办税<br/>阶段",
    fn: bqtpBsjd
  },
  {
    name: "涉税服务机构类型",
    fn: bqtpJglx
  }
];
const result = ref([]);

const fetchBatch = async () => {
  result.value = [];
  const data = [];
  loading.value = true;
  for (let t = 0; t < requestFns.length; t++) {
    let res = await requestFns[t].fn(params.value);
    data.push({
      name: requestFns[t].name,
      children: res.data || []
    });
  }
  result.value = data;
  loading.value = false;
  emitData();
};
const fetchCzfx = async () => {
  result.value = [];
  loading.value = true;
  getLabelAtlas(params.value).then((res) => {
    const { data, code } = res;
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
        {
          name: "行业<br/>大类",
          children: industryCategory
        },
        {
          name: "业务<br/>事项",
          children: businessItem
        },
        {
          name: "业务<br/>场景",
          children: businessScenario
        },
        {
          name: "税费<br/>种类",
          children: taxType
        },
        {
          name: "办税<br/>渠道",
          children: handleTaxChannel
        },
        {
          name: "部门<br/>条线",
          children: departmentLine
        },
        {
          name: "诉求人员身份",
          children: appealPeopleIdentity
        },
        {
          name: "市场主体类型",
          children: marketType
        },
        {
          name: "企业<br/>类型",
          children: companyType
        },
        {
          name: "信用<br/>等级",
          children: creditLevel
        },
        {
          name: "办税<br/>阶段",
          children: handleTaxStage
        },
        {
          name: "涉税服务机构类型",
          children: taxServiceAgencyType
        }
      ];
      loading.value = false;
      emitData();
    }
  });
};

const emitData = () => {
  emit(
    "requested",
    result.value
      .map((item) => {
        return {
          name: item.name.replace(/<br\/>/g, ""),
          children: item.children.slice(0, 5)
        };
      })
      .filter((item) => {
        return item.children.length > 0;
      })
  );
};

const handleResize = async () => {
  // let base = 920;
  // if (base > width) {
  //   scale.value = width / base;
  // } else {
  //   scale.value = 1;
  // }
  // 已经不需要resize了 但是有方法暴露 暂时先保留
};

onMounted(() => {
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

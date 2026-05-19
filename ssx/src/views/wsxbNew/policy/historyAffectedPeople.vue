<template>
  <div class="py-8">
    <AffectedPeople
      title="可能影响人群"
      :total="totalCount"
      :loading="loading"
      :items="affectedPeopleData"
    >
      <template #extra>
        <div class="flex items-center gap-1">
          <el-tooltip
            content="需进一步咨询事项的纳税服务对象群体。按单个标签和标签组合分别统计人群数量，先基于单个标签下的多个值之间取并集，再按多个标签之间取交集得到最终人群数"
            placement="top"
          >
            <img :src="zyIcon" alt="" />
          </el-tooltip>
          基于历史关联政策大模型预判结果
        </div>
      </template>
    </AffectedPeople>
  </div>
</template>

<script setup>
import { ref, watch, computed, toRefs } from "vue";
import AffectedPeople from "./affectedPeople.vue";
import sqrsfIcon from "@/assets/images/prejudge/demand_personnel_identity.png";
import kzztdjlxIcon from "@/assets/images/prejudge/levy_subject_registration_type.png";
import djzclxIcon from "@/assets/images/prejudge/registration_type.png";
import qtwlmjzyIcon from "@/assets/images/prejudge/industry_small_category_name.png";
import qthxIcon from "@/assets/images/prejudge/enterprise_cut_type.png";
import zzsnsrlxIcon from "@/assets/images/prejudge/value_added_taxpayer_type.png";
import zyIcon from "@/assets/images/wsxb/zy.png";
import { predictDemandPersonApi } from "@/api/wsxb";

const props = defineProps({
  params: {
    type: Object
  },
  audienceListFirst: {
    type: Array,
    default: () => []
  }
});
const { params } = toRefs(props);
const emit = defineEmits(["requested"]);

const loading = ref(true);

const affectedPeopleData = ref([]);

const totalCount = ref(0);

const iconMap = {
  appealPeopleIdentity: sqrsfIcon,
  marketType: kzztdjlxIcon,
  registrationType: djzclxIcon,
  industryCategory: qtwlmjzyIcon,
  companyType: qthxIcon,
  taxpayerType: zzsnsrlxIcon
};

const map = {
  appealPeopleIdentity: "诉求人身份",
  marketType: "课征主体登记类型",
  registrationType: "登记注册类型",
  industryCategory: "行业小类",
  companyType: "企业划型",
  taxpayerType: "增值税纳税人类型"
};

const policyPredictDemandPerson = async (label) => {
  loading.value = true;
  const { data } = await predictDemandPersonApi({
    labels: params.value.labels.concat(label),
    includeZeroLabel: false
  });
  affectedPeopleData.value = Object.keys(map)
    .filter((key) => {
      return Array.isArray(data[key]) && data[key].length;
    })
    .map((key) => ({
      icon: iconMap[key],
      title: map[key],
      type: data[key][0].name,
      count: data[key][0].countInt
    }));

  totalCount.value = data.totalNum || 0;
  loading.value = false;
  emit("requested", data);
};

watch(
  () => params.value,
  () => {
    loading.value = true;
  },
  { immediate: true, deep: true }
);

watch(
  () => props.audienceListFirst,
  (newVal) => {
    if (newVal.length) {
      policyPredictDemandPerson(newVal);
    }
  },
  {
    deep: true
  }
);
</script>

<style lang="scss" scoped>
.cell-item {
  text-align: center;
  font-size: 16px;
  padding: 4px 0;
}
</style>

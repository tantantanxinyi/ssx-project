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
          <img :src="zyIcon" alt="" />
          基于政策原文大模型预判结果
        </div>
      </template>
    </AffectedPeople>
  </div>
</template>

<script setup>
import { ref, watch, computed, toRefs } from "vue";
import AffectedPeople from "./affectedPeople.vue";
import sqrsfIcon from "@/assets/images/prejudge/诉求人身份.png";
import kzztdjlxIcon from "@/assets/images/prejudge/课征主体登记类型.png";
import djzclxIcon from "@/assets/images/prejudge/登记注册类型.png";
import qtwlmjzyIcon from "@/assets/images/prejudge/行业小类.png";
import qthxIcon from "@/assets/images/prejudge/企业划型.png";
import zzsnsrlxIcon from "@/assets/images/prejudge/增值税纳税人类型.png";
import zyIcon from "@/assets/images/wsxb/zy.png";
import { getAffectPeopleApi } from "@/api/wsxb";

const props = defineProps({
  params: {
    type: Object
  }
});
const { params } = toRefs(props);
const emit = defineEmits(["requested"]);

const loading = ref(false);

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

const queryParams = computed(() => {
  return {
    ...params.value,
    fileType: "0"
  };
});

const policyPredictDemandPerson = async (params) => {
  loading.value = true;
  const { data } = await getAffectPeopleApi(params);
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
    policyPredictDemandPerson(queryParams.value);
  },
  {
    immediate: true,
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

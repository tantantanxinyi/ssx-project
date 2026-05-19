<template>
  <app-marked-report
    :template="template"
    :html="html"
    :type="type"
    @back="handleBack"
    @save="handleSave"
  />
</template>

<script setup>
import { ref, watch } from "vue";
import {
  groupNegativeCaseTypeApi,
  groupAreaByMonthApi,
  getServiceTaboosApi,
  getNegativeCaseBasisApi,
  groupAreaApi
} from "@/api/znzj";
import { getZnzjPrompt } from "@/api/prompt";
const props = defineProps({
  params: {
    type: Object,
    required: true
  },
  area: {
    type: Object,
    required: true
  },
  html: {
    type: String,
    default: ""
  },
  type: {
    type: Number,
    default: 0
  }
});

const template = ref("");
const init = async () => {
  if (props.html) {
    return;
  }
  const { data: dataList } = await groupAreaByMonthApi(props.params);
  const { data: typeList } = await groupNegativeCaseTypeApi(props.params);
  const { data: fwjyList } = await getServiceTaboosApi(props.params);
  const { data: allbtjList } = await getNegativeCaseBasisApi(props.params);
  let areaParams = {
    ...props.params,
    orderKey: "ratio",
    orderType: "desc",
    pageNum: 1,
    pageSize: 10
  };
  if (props.params.areaLabels && props.params.areaLabels.length) {
    areaParams.pageSize = 100;
  }
  const { data: areaList } = await groupAreaApi(areaParams);
  const areaSortList = areaList.data || [];
  template.value = await getZnzjPrompt(
    props.params,
    props.area,
    dataList,
    typeList,
    fwjyList,
    allbtjList,
    areaSortList
  );
};
const emit = defineEmits(["save", "back"]);

const handleSave = (title, data) => {
  emit("save", title, data);
};
const handleBack = () => {
  emit("back");
};

watch(
  () => props.template,
  () => {
    init();
  },
  { immediate: true }
);
</script>

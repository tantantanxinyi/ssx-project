<template>
  <div class="file-association">
    <div class="file-association-mindmap">
      <app-loading v-if="loading" />
      <FileAssociationMap
        v-else
        :data="dataList"
        :params="params"
        ref="mapRef"
      ></FileAssociationMap>
      <div class="full-screen" @click="handleClick"></div>
    </div>
    <div class="file-association-timeline" v-if="!isFull">
      <app-loading v-if="loading" />
      <TimeLine :data="dataList" v-else> </TimeLine>
    </div>
  </div>
</template>
<script setup>
import { ref, onMounted } from "vue";
import TimeLine from "./timeLine.vue";
import FileAssociationMap from "./fileAssociationMap.vue";
import { getTaxFileRelListApi } from "@/api/zcfx";
const emit = defineEmits(["requested"]);
const props = defineProps({
  params: {
    type: Object,
    required: true
  }
});
const mapRef = ref();
const dataList = ref([]);
const isFull = ref(false);
const loading = ref(false);
const resize = () => {
  mapRef.value && mapRef.value.resize();
};

const handleClick = () => {
  isFull.value = !isFull.value;
};

onMounted(() => {
  loading.value = true;
  getTaxFileRelListApi(props.params.mainTitle).then(({ data }) => {
    loading.value = false;
    if (data && data.length) {
      dataList.value = data;
    }
    const { mainTitle, filePublishTime } = props.params;
    dataList.value = dataList.value
      .map((item) => {
        let { publishTime, title } = item;
        let d1 = new Date(filePublishTime);
        let d2 = new Date(publishTime);
        let leftTitle = "";
        let rightTitle = "";
        let newPublishTime = "";
        if (d1 > d2) {
          leftTitle = mainTitle;
          rightTitle = title;
          newPublishTime = filePublishTime;
        } else {
          leftTitle = title;
          rightTitle = mainTitle;
          newPublishTime = publishTime;
        }
        return {
          ...item,
          leftTitle,
          rightTitle,
          newPublishTime
        };
      })
      .sort((a, b) => {
        return new Date(a.newPublishTime) - new Date(b.newPublishTime);
      });
    emit("requested", data || []);
  });
});

defineExpose({
  resize
});
</script>
<style lang="scss" scoped>
.file-association {
  height: 100%;
  overflow: hidden;
  display: flex;
  &-mindmap {
    flex: 1;
    height: 100%;
    border: 1px solid #abc0e4;
    position: relative;
    .full-screen {
      width: 20px;
      height: 20px;
      position: absolute;
      top: 20px;
      right: 20px;
      z-index: 999;
      cursor: pointer;
      background: url("@/assets/images/full-screen.png") center center no-repeat;
      &:hover {
        background: url("@/assets/images/full-screen-hover.png") center center
          no-repeat;
      }
    }
  }
  &-timeline {
    width: 460px;
    height: 100%;
    margin-left: 20px;
    overflow: hidden;
    border: 1px solid #abc0e4;
  }
}
</style>

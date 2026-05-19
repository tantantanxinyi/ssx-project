<template>
  <div class="h-full overflow-auto">
    <div v-if="uuid">
      <div class="mb-[30px]" v-if="loading || reloading || data.length">
        <app-loading
          text="正在聚类中，数据越多，聚类时间越长，请等待1-10分钟..."
          class="p-2"
          v-if="loading"
        />
        <app-loading v-if="reloading" />

        <div v-else-if="data.length">
          <div class="flex flex-col justify-center items-center pt-[50px]">
            <el-icon style="font-size: 60px; color: #2fdaaa"
              ><SuccessFilled
            /></el-icon>
            <div class="text-[20px] mt-[30px]">聚类完成</div>
          </div>

          <div class="flex justify-center mt-[40px]">
            <el-button
              type="primary"
              @click="handleDownload"
              :disabled="!hasMenuPerm(moduleList.ksfx.ssjl.download)"
              >下载聚类结果</el-button
            >
            <el-button type="primary" plain @click="handleReport"
              >生成报告</el-button
            >
          </div>
        </div>
      </div>
    </div>
    <app-panel v-if="historyData.length">
      <div class="p-[20px]">
        <div class="text-primary mb-[10px]">
          <img
            src="@/assets/images/history.png"
            alt=""
            class="w-[16px] h-[16px] align-[-2px]"
          />
          最近10次聚类记录
        </div>
        <div
          v-for="(item, index) in historyData"
          :key="item.id"
          class="leading-[32px] text-ellipsis overflow-hidden w-full whitespace-nowrap cursor-pointer hover:text-primary"
          :title="item.bgTitle"
          @click="handleClick(item)"
        >
          {{ index + 1 }}.<span class="ml-[8px]">{{ item.bgTitle }}</span>
        </div>
      </div>
    </app-panel>
  </div>
</template>
<script setup>
import { onMounted, ref } from "vue";
import { SuccessFilled } from "@element-plus/icons-vue";
import {
  demandsClustering,
  downloadDemandsClustering,
  getClusterList
} from "@/api/wtfx";
import { flattenTree, getSelectedTreeDataByIds } from "@/utils/labels";
import { useRouter } from "vue-router";
import { ssjlHistorys } from "@/api/rdbz";
import { aesEncrypt } from "@/utils/safety.js";
import { useLongParams } from "@/hooks/useLongParams";
import { useStore } from "vuex";
import { moduleList } from "@/utils";
import { hasMenuPerm } from "@/utils/perm";

const store = useStore();
const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  },
  uuid: {
    type: String,
    default: ""
  }
});
const treeData = flattenTree(store.state.labelTree.data);
const router = useRouter();
const loading = ref(false);
const reloading = ref(false);
const data = ref([]);
const historyData = ref([]);
const emit = defineEmits(["clustering-report", "clustering-finished"]);
const getCheckedLabels = (list) => {
  const otherLabels = getSelectedTreeDataByIds(list, treeData);
  return otherLabels.map((item) => {
    return {
      code: item.code,
      value: item.value
    };
  });
};

const handleDownload = () => {
  downloadDemandsClustering({
    list: data.value
  });
};

const handleReport = () => {
  emit("clustering-report", {
    data: data.value,
    specificDescription: props.params.specificDescription
  });
};

const doClustering = () => {
  if (!props.uuid) {
    return;
  }
  loading.value = true;
  data.value = [];
  demandsClustering(
    Object.assign({}, props.params, {
      pageNum: 1,
      pageSize: 10000
    }),
    props.uuid
  )
    .then((res) => {
      loading.value = false;
      data.value = res.data || [];
      // const content = JSON.stringify(res.data || []);
      // saveClusterLog({
      //   zbuuid: props.uuid,
      //   content
      // });
      emit("clustering-finished");
    })
    .catch(() => {
      emit("clustering-error");
    });
};

const handleClick = async (item) => {
  if (item.id === props.uuid) {
    return;
  }
  let labels = [];
  if (item.labels) {
    labels = item.labels.split(",").map((item) => Number(item));
  }
  let labelsName = getCheckedLabels(labels);
  const p = aesEncrypt(
    JSON.stringify({
      isHistory: true,
      startTime: item.startTime,
      endTime: item.endTime,
      labels: labels,
      areaLabel: item.areaLabel ? JSON.parse(item.areaLabel) : {},
      orderKey: item.orderKey,
      orderType: item.orderType,
      description: item.hitTag,
      labelsName: labelsName
    })
  );
  router.replace({
    path: `/clustering`,
    query: {
      keyword: item.bgTitle,
      uuid: item.id,
      queryUuid: useLongParams().save(p)
    }
  });
};

const getHistoryClustering = async () => {
  //获取历史聚类记录
  const { data: historyRes } = await ssjlHistorys("6");
  historyData.value = historyRes.slice(0, 10);
};

const reloadClustering = async () => {
  //获取聚类结果
  const target = historyData.value.find((item) => {
    return item.id === props.uuid;
  });
  if (target) {
    reloading.value = true;
    const { data: clusterList } = await getClusterList(props.uuid);
    data.value = clusterList || [];
    reloading.value = false;
  }
};

onMounted(async () => {
  await getHistoryClustering();
  reloadClustering();
});

defineExpose({
  doClustering,
  reloadClustering
});
</script>

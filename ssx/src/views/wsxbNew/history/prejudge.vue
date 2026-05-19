<template>
  <app-container
    useActBeforeComplaintMenu
    :use-channel="false"
    use-back
    :title="['未诉先办', '根据历史诉求研判']"
  >
    <template #left></template>
    <div class="prejudge h-full overflow-auto use-scrollbar">
      <PrejudgeTop
        @requested="handleRequested"
        @update="handleUpdate"
        :demand="demand"
        :type="0"
        :total="total"
        :loading="loading"
      />
      <PrejudgeCenter
        :params="params"
        :labels="peopleLabels"
        :questions="questions"
        v-if="isRequested"
      />
    </div>
  </app-container>
</template>

<script setup>
defineOptions({
  name: "WsxbHistoryPrejudge"
});
import { onMounted, ref } from "vue";
import { aesDecrypt } from "@/utils/safety";
import { useRoute } from "vue-router";
import PrejudgeTop from "./prejudgeTop.vue";
import PrejudgeCenter from "./prejudgeCenter.vue";
import { predictDemandPersonApi } from "@/api/wsxb";
import { convertKey } from "@/utils";

const route = useRoute();
const params = ref(JSON.parse(aesDecrypt(route.query.params)));
const questions = ref(JSON.parse(aesDecrypt(route.query.questions)));
const predictDemand = ref(JSON.parse(aesDecrypt(route.query.predictDemand)));
const peopleLabels = ref([]);
const isRequested = ref(false);
const demand = ref([]);
const total = ref(0);
const loading = ref(false);
const editData = ref([]);
const isFetch = ref(false);

const handleRequested = (labels) => {
  peopleLabels.value = labels;
  isRequested.value = true;
};

const handleUpdate = (labels, ed) => {
  peopleLabels.value = labels;
  editData.value = ed;
  updateFetchData();
};

const predictDemandToLabels = (demand) => {
  let labels = [];
  Object.keys(demand)
    .filter((key) => {
      return convertKey(key) && predictDemand.value[key];
    })
    .map((key) => {
      const keys = convertKey(key);
      if (keys) {
        const names = predictDemand.value[key];
        names.forEach((item) => {
          labels.push({
            code: keys.code,
            value: item.name
          });
        });
      }
    });
  return labels;
};

const editDataToLabels = (editData) => {
  const labels = [];
  editData.forEach(({ code, values }) => {
    values.forEach((item) => {
      labels.push({
        code,
        value: item
      });
    });
  });
  return labels;
};

const fetchData = (labels) => {
  loading.value = true;
  // const newParams = Object.assign({}, params.value, {
  //   labels: params.value.labels.concat(labels)
  // });
  predictDemandPersonApi({
    labels: params.value.labels.concat(labels),
    includeZeroLabel: isFetch.value
  }).then(({ data }) => {
    loading.value = false;
    if (data) {
      total.value = data.totalNum || 0;
      demand.value = Object.keys(data)
        .filter((key) => {
          return convertKey(key) && data[key];
        })
        .map((key) => {
          const names = data[key]
            .map((item) => {
              return item.name;
            })
            .join(",");
          const count = data[key]
            .map((item) => item.countInt)
            .reduce((a, b) => a + b, 0);
          const keys = convertKey(key);
          return {
            code: keys.code,
            labelDescr: keys.desc,
            value: names,
            count: count,
            list: data[key]
          };
        });
    } else {
      total.value = 0;
      demand.value = [];
    }
    if (!isFetch.value) {
      isFetch.value = true;
    }
  });
};

const firstFetchData = () => {
  const labels = predictDemandToLabels(predictDemand.value);
  fetchData(labels);
};

const updateFetchData = () => {
  const labels = editDataToLabels(editData.value);
  fetchData(labels);
};

onMounted(() => {
  firstFetchData();
});
</script>

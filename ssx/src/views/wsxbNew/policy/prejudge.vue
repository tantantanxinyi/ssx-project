<template>
  <app-container
    useActBeforeComplaintMenu
    :use-channel="false"
    use-back
    :title="['未诉先办', '根据新政策研判']"
  >
    <template #left></template>
    <app-empty
      v-if="!initLoading && (!tabList.length || !questions.length)"
      text="该政策未预判出将诉人群及诉求"
    ></app-empty>
    <div class="prejudge h-full overflow-auto use-scrollbar" v-else>
      <PrejudgeAnalysis
        :questions="questions"
        :lxList="lxList"
        :loading="initLoading"
      />
      <div class="p-4">
        <app-tabs v-model="active">
          <app-tab-pane
            v-for="(item, index) in tabList"
            :label="item.label"
            :name="item.name"
            :key="index"
          >
            <PrejudgeCenter
              ref="prejudgeCenters"
              :params="params"
              :fileData="data"
              :questions="tabQuestions[index]"
              :demand="item.demands"
              :total="item.total"
              :init-loading="initLoading"
            />
          </app-tab-pane>
        </app-tabs>
      </div>
    </div>
  </app-container>
</template>

<script setup>
defineOptions({
  name: "WsxbPolicePrejudge"
});
import { ref, onMounted } from "vue";
import { aesDecrypt } from "@/utils/safety";
import PrejudgeAnalysis from "./prejudgeAnalysis.vue";
import PrejudgeCenter from "./prejudgeCenter.vue";
import {
  getPolicyKnowledgeApi,
  policyPredictDemandPersonApi,
  predictDemandPersonApi
} from "@/api/wsxb";
import { useRoute } from "vue-router";
import { convertKey, distributeToFourModules } from "@/utils";
import { useLongParams } from "@/hooks/useLongParams";

const route = useRoute();
const params = ref(JSON.parse(aesDecrypt(route.query.params)));
const query = JSON.parse(useLongParams().get(route.query.queryUuid));
const data = ref(query);
const questions = ref([]);
const initLoading = ref(true);
const active = ref(0);
const tabList = ref([]);
const tabQuestions = ref([]);
const lxList = ref({});
const splitObjectToArray = (obj) => {
  const result = [];
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      const value = obj[key];
      if (value == null || value === "") {
        continue;
      }
      const values = value
        .split(",")
        .map((v) => v.trim())
        .filter((v) => v !== "");
      values.forEach((value) => {
        result.push({
          code: key,
          value: value
        });
      });
    }
  }
  return result;
};

const mergeDemandsByCode = (demandsList) => {
  const codeMap = new Map();
  demandsList.forEach((item) => {
    const { demands } = item;
    demands.forEach((demand) => {
      const { code, labelDescr, value } = demand;
      if (!codeMap.has(code)) {
        codeMap.set(code, {
          labelDescr,
          values: new Set()
        });
      }
      const valueArray = value
        .split(",")
        .map((v) => v.trim())
        .filter((v) => v !== "");
      valueArray.forEach((v) => {
        codeMap.get(code).values.add(v);
      });
    });
  });
  const result = Array.from(codeMap.entries())
    .map(([_code, data]) => {
      const valuesArray = Array.from(data.values).filter((v) => v !== "");
      if (valuesArray.length > 0) {
        return `${data.labelDescr}: ${valuesArray.join(", ")}`;
      }
      return null;
    })
    .filter((item) => item !== null);

  return result;
};

const processApiData = (data) => {
  if (!data) {
    return { demands: [], total: 0 };
  }
  const total = data.totalNum || 0;
  const demands = Object.keys(data)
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

  return { demands, total };
};

const initTabList = async (labels) => {
  tabList.value = [];
  const apiPromises = labels.map(async (labelObj, index) => {
    const label = splitObjectToArray(labelObj);
    try {
      const res = await predictDemandPersonApi({
        labels: params.value.labels.concat(label),
        includeZeroLabel: false
      });
      const { demands, total } = processApiData(res.data);
      return {
        label: labels.length === 1 ? "将诉人群" : `将诉人群${index + 1}`,
        name: index,
        demands: demands,
        total: total
      };
    } catch (error) {
      return {
        label: labels.length === 1 ? "将诉人群" : `将诉人群${index + 1}`,
        name: index,
        demands: [],
        total: 0
      };
    }
  });
  const tabListItems = await Promise.all(apiPromises);
  tabList.value = tabListItems;
  lxList.value = mergeDemandsByCode(tabList.value);
};

const initData = async () => {
  initLoading.value = true;
  try {
    const [knowledgeRes, peopleLabelRes] = await Promise.all([
      getPolicyKnowledgeApi({ text: data.value.title }),
      policyPredictDemandPersonApi({
        title: data.value.title,
        content: data.value.originContent || data.value.content
      })
    ]);
    const filteredData = knowledgeRes.data.filter(
      (item) => item.knowledgeType === "3"
    );
    if (filteredData && filteredData.length) {
      questions.value = filteredData;
    }
    const labels = peopleLabelRes.data["标签组合"];
    if (labels?.length) {
      const validLabels = labels.filter((labelObj) =>
        Object.values(labelObj).some((value) => value != null && value !== "")
      );
      let sliceLabels = [];
      const questionLength = questions.value.length;
      const validLabelsLength = validLabels.length;
      let expectedCount;
      if (questionLength > 10) {
        expectedCount = validLabelsLength;
      } else if (questionLength >= 8) {
        expectedCount = 3;
      } else if (questionLength >= 5) {
        expectedCount = 2;
      } else {
        expectedCount = 1;
      }
      const actualCount = Math.min(expectedCount, validLabelsLength);
      sliceLabels = validLabels.slice(0, actualCount);
      if (sliceLabels.length) {
        if (sliceLabels.length === 1) {
          tabQuestions.value = [questions.value];
        } else {
          tabQuestions.value = distributeToFourModules(
            questions.value,
            sliceLabels.length
          );
        }
        await initTabList(sliceLabels);
      }
    }
  } finally {
    initLoading.value = false;
  }
};

onMounted(async () => {
  await initData();
});
</script>

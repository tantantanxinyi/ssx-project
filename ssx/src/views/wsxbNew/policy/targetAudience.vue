<template>
  <app-panel useBg :loading="loading">
    <div class="title">
      历史诉求人群分布<el-tooltip
        content="当前分类的诉求量占top5总诉求量的占比"
      >
        <img
          src="@/assets/images/info.png"
          alt=""
          width="18"
          height="18"
          class="ml-2 align-middle"
        />
      </el-tooltip>
    </div>
    <div class="target">
      <div
        v-if="chartsData.length"
        class="grid grid-cols-3 gap-4 h-full overflow-auto sqrq"
      >
        <app-panel
          v-for="item in chartsData"
          :key="item.key"
          :title="item.title"
          :empty="!item.list.length"
        >
          <app-table :table-data="item.list.slice(0, 5)">
            <app-table-column
              label="排名"
              type="index"
              :width="80"
              align="center"
            />
            <app-table-column
              prop="name"
              :label="getTitle(item)"
              show-overflow-tooltip
            />
            <app-table-column prop="countInt" label="诉求量" :width="120">
              <template #default="{ row, index }">
                <app-row-count
                  :max-count="item.max"
                  :count="row.countInt"
                  :color="colors[index]"
                />
              </template>
            </app-table-column>
            <app-table-column prop="ratioNumber" label="占比" :width="120">
              <template #default="scope">
                <app-circle-count :percentage="scope.row.ratioNumber" />
              </template>
            </app-table-column>
          </app-table>
        </app-panel>
      </div>
      <app-empty v-else />
    </div>
  </app-panel>
</template>

<script setup>
import { ref, watch } from "vue";
import { getPolicyLabelAtlasApi } from "@/api/wsxb";
import { convertKey } from "@/utils";
const colors = ["#F7413D", "#FF9249", "#28C8B2", "#3374EB", "#3374EB"];
const emit = defineEmits(["requested"]);
const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  }
});

const getMax = (list) => {
  return Math.max(...list.map((item) => item.countInt));
};

const chartsData = ref([]);

const loading = ref(false);

const getTitle = (item) => {
  if (item.title === "课征主体登记类型TOP5") {
    return "市场主体类型";
  }
  return item.title.slice(0, -4);
};

const map = {
  appealPeopleIdentity: "诉求人身份TOP5",
  marketType: "课征主体登记类型TOP5",
  registrationType: "登记注册类型TOP5",
  industryCategory: "行业小类TOP5",
  companyType: "企业划型TOP5",
  taxpayerType: "增值税纳税人类型TOP5"
};

const convertArrayKeys = (dataArray) => {
  return dataArray.map((item) => {
    const converted = convertKey(item.code);
    if (converted) {
      return {
        code: converted.code,
        value: item.value
      };
    }
    return [];
  });
};

const getAllData = (params) => {
  loading.value = true;
  getPolicyLabelAtlasApi(params).then(({ data }) => {
    //可能为null
    if (data) {
      chartsData.value = Object.keys(map)
        .filter((key) => {
          return Array.isArray(data[key]) && data[key].length;
        })
        .map((key) => ({
          key,
          title: map[key],
          list: data[key],
          max: getMax(data[key])
        }));
    } else {
      chartsData.value = [];
    }
    let getListFirst = [];
    chartsData.value.forEach((item) => {
      getListFirst.push({
        code: item.key,
        value: item.list?.[0]?.name
      });
    });
    getListFirst = convertArrayKeys(getListFirst);
    emit("requested", getListFirst);
    loading.value = false;
  });
};

watch(
  () => props.params,
  () => {
    getAllData(props.params);
  },
  {
    deep: true,
    immediate: true
  }
);
</script>

<style lang="scss" scoped>
@media screen and (max-width: 1780px) {
  .sqrq {
    grid-template-columns: repeat(2, 1fr);
  }
}

:deep(.app-panel-body) {
  height: auto !important;
}

.title {
  padding: 20px 30px 0 20px;
  font-weight: 700;
  font-size: 18px;
}

.target {
  height: 100%;
  background-color: white;
  border-radius: 15px;
  padding: 20px;
}

:deep(.app-panel) {
  width: 100%;
}
</style>

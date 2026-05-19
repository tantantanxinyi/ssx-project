<template>
  <div class="wrap">
    <div class="search-wrap">
      <div class="search-left">
        <app-sort-tag-group :tags="tags" v-model="tagValue" />
      </div>
      <div class="search-right">
        <app-time-popover
          class="search-right-item"
          v-model:startTime="startTime"
          v-model:endTime="endTime"
          @change="handleTimeChange"
        />
        <app-area-popover
          class="search-right-item"
          v-model="areaCode"
          @change="handleAreaChange"
        />

        <app-select-popover
          class="search-right-item"
          v-model="sqrsf"
          :options="demandPersonnelIdentityList"
          label="诉求人身份"
        />

        <app-select-popover
          class="search-right-item"
          v-model="bsqd"
          :options="demandChannelList"
          label="诉求提及办税渠道"
        />

        <app-keywords-popover class="search-right-item" v-model="keywords" />

        <el-button
          size="small"
          type="primary"
          plain
          :icon="Download"
          :disabled="
            !Boolean(totalNum) || !hasMenuPerm(moduleList.srfx.ddfx.download)
          "
          @click="handleDown"
          >下载</el-button
        >
      </div>
    </div>
    <div class="content-wrap">
      <List
        :params="params"
        @getList="getList"
        :areaParams="currentArea"
      ></List>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from "vue";
import { Download } from "@element-plus/icons-vue";
import List from "./list.vue";
import { useStore } from "vuex";
import { demandPersonnelIdentity, demandChannel } from "@/utils/common";
import { downloadPageListApi } from "@/api/ddfx";
import { cloneDeep } from "lodash";
import { moduleList } from "@/utils";
import { hasMenuPerm } from "@/utils/perm";
const store = useStore();
const props = defineProps({
  baseParams: {
    type: Object,
    default: () => {}
  }
});
const emit = defineEmits(["update:params"]);
const tags = [
  {
    key: "sql",
    title: "诉求量"
  },
  {
    key: "bhl",
    title: "环比"
  }
];
const tagValue = ref({
  key: "sql",
  type: "desc"
});
const area = ref(props.baseParams.area);
const areaCode = ref(props.baseParams.areaCode);
const startTime = ref(props.baseParams.startTime);
const endTime = ref(props.baseParams.endTime);
const keywords = ref("");
const sqrsf = ref("");
const bsqd = ref("");
const totalNum = ref(0);
const currentArea = ref(props.baseParams.currentArea);
const demandPersonnelIdentityList = ref([]);
const demandChannelList = ref([]);

const params = computed(() => {
  const labels = cloneDeep(area.value);
  if (sqrsf.value) {
    labels.push({ code: "demand_personnel_identity", value: sqrsf.value });
  }
  if (bsqd.value) {
    labels.push({ code: "demand_channel", value: bsqd.value });
  }
  return {
    startTime: startTime.value,
    endTime: endTime.value,
    orderType: tagValue.value.type,
    orderKey: tagValue.value.key,
    labels: labels,
    subKey: keywords.value
  };
});

const handleTimeChange = () => {
  emit("update:params", {
    ...props.baseParams,
    startTime: startTime.value,
    endTime: endTime.value
  });
};

const handleAreaChange = (
  node,
  _parentNode,
  _parentData,
  _fullFormatValue,
  fullFormatValueLabels
) => {
  currentArea.value = {
    code: node.code,
    id: node.id,
    value: node.value
  };
  //如果是省级下的市，要带上省
  area.value = fullFormatValueLabels;
  emit("update:params", {
    ...props.baseParams,
    areaCode: areaCode.value,
    area: area.value
  });
};

const handleDown = () => {
  downloadPageListApi("堵点分析", params.value);
};

const getList = ({ total }) => {
  totalNum.value = total;
};

const getLabels = () => {
  const labels = store.state.labelTree.data;
  const base = [
    {
      name: "请选择",
      value: ""
    }
  ];
  const dpiList = labels.find(
    (item) => item.code === demandPersonnelIdentity
  ).children;
  const dcList = labels.find((item) => item.code === demandChannel).children;
  demandPersonnelIdentityList.value = base.concat(
    dpiList.map((item) => {
      return {
        name: item.value,
        value: item.value
      };
    })
  );
  demandChannelList.value = base.concat(
    dcList.map((item) => {
      return {
        name: item.value,
        value: item.value
      };
    })
  );
};
onMounted(() => {
  getLabels();
});

watch(
  () => props.baseParams,
  (val) => {
    area.value = val.area;
    areaCode.value = val.areaCode;
    startTime.value = val.startTime;
    endTime.value = val.endTime;
  },
  {
    deep: true
  }
);
</script>

<style lang="scss" scoped>
.wrap {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  .search-wrap {
    display: flex;
    align-items: center;
    margin-bottom: 20px;
    .search-left {
      flex: 1;
    }
    .search-right {
      display: flex;
      align-items: center;
      :deep(.search-right-item) {
        margin-right: 10px;
      }
    }
  }
  .content-wrap {
    flex: 1;
    overflow: hidden;
    display: flex;
    width: 100%;
    .entry-list {
      flex: 1;
      &:nth-child(2) {
        margin-left: 20px;
      }
    }
  }
}
</style>

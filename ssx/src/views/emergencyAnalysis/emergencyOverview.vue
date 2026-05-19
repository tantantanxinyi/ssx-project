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
          v-model="demandChannel"
          :options="demandChannelOptions"
          label="诉求提及办税渠道"
        />
        <app-keywords-popover class="search-right-item" v-model="keywords">
        </app-keywords-popover>

        <el-button
          size="small"
          type="primary"
          plain
          :icon="Download"
          @click="handleDown"
          :disabled="
            !Boolean(total) || !hasMenuPerm(moduleList.srfx.ydsj.download)
          "
          >下载</el-button
        >
      </div>
    </div>
    <div class="content-wrap">
      <List
        :params="params"
        :parentParams="parentParams"
        v-if="params.labels?.length"
        @requested="getList"
      ></List>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { useStore } from "vuex";
import { Download } from "@element-plus/icons-vue";
import {
  area_default,
  area_parent_default,
  area_all_default,
  getFullAreaArray
} from "@/utils/common";
import List from "./list.vue";
import { downloadPageListApi } from "@/api/ydsj.js";
import { labelMapToArray } from "@/utils/labels";
import { moduleList } from "@/utils";
import { hasMenuPerm } from "@/utils/perm";
import { cloneDeep } from "lodash";

const emit = defineEmits(["update:params"]);
const props = defineProps({
  baseParams: {
    type: Object,
    default: () => {}
  }
});
const store = useStore();
const tags = [
  {
    key: "gdkssj",
    title: "时间"
  },
  {
    key: "sql",
    title: "诉求量"
  },
  {
    key: "bhl",
    title: "环比"
  },
  {
    key: "jjl",
    title: "解决率"
  }
];
const tagValue = ref({
  key: "gdkssj",
  type: "desc"
});
const area = ref(props.baseParams.area);
const areaCode = ref(props.baseParams.areaCode);
const startTime = ref(props.baseParams.startTime);
const endTime = ref(props.baseParams.endTime);
const demandChannel = ref("");
const demandChannelList = ref([]);
const allArea = ref(area_all_default());

const keywords = ref("");
const total = ref(0);
const parentParams = ref({
  parentCode: area_parent_default().code,
  parentName: area_parent_default().name
});

const demandChannelOptions = computed(() => {
  const labels = store.state.labelTree.data;
  const base = [
    {
      name: "请选择",
      value: ""
    }
  ];
  const options = labels.find(
    (item) => item.code === "demand_channel"
  ).children;
  demandChannelList.value = base.concat(
    options.map((item) => {
      return {
        name: item.value,
        value: item.value
      };
    })
  );
  return demandChannelList.value;
});

const params = computed(() => {
  const labels = cloneDeep(area.value);
  if (demandChannel.value) {
    labels.push({
      code: "demand_channel",
      value: demandChannel.value
    });
  }
  return {
    startTime: startTime.value,
    endTime: endTime.value,
    orderType: tagValue.value.type,
    orderKey: tagValue.value.key,
    labels: labels,
    subKey: keywords.value,
    allArea: allArea.value
  };
});

const findTreeNodeById = (id, root) => {
  if (root.id === id) {
    return root;
  }
  if (root.children && root.children.length > 0) {
    for (const child of root.children) {
      const found = findTreeNodeById(child, id);
      if (found) {
        return found;
      }
    }
  }
  return null;
};

const handleDown = () => {
  downloadPageListApi("异动事件", params.value);
};

const getList = (data) => {
  total.value = data.total;
};

const getFullArea = (data) => {
  let fullFormatValue = getFullAreaArray([data]);
  return labelMapToArray(fullFormatValue.length ? fullFormatValue[0] : {});
};

const handleTimeChange = () => {
  emit("update:params", {
    ...props.baseParams,
    startTime: startTime.value,
    endTime: endTime.value
  });
};

const handleAreaChange = (
  node,
  parentNode,
  _parentData,
  _fullFormatValue,
  fullFormatValueLabels
) => {
  let mapId = area_default().id;
  if (!node.children.length) {
    mapId = node.pid;
  } else {
    mapId = node.id;
  }
  area.value = [
    {
      code: node.code,
      mapId: mapId,
      value: node.value
    }
  ];
  parentParams.value.parentCode = parentNode.code;
  parentParams.value.parentName = parentNode.name;
  allArea.value = fullFormatValueLabels;
  emit("update:params", {
    ...props.baseParams,
    area: area.value,
    areaCode: areaCode.value
  });
};

// onMounted(() => {
//   const arr = store.state.areaTree.data;
//   let mapId = area_default().id;
//   if (arr && arr.length) {
//     const result = findTreeNodeById(area_default().id, arr[0]);
//     if (result) {
//       if (result.children && result.children.length) {
//         mapId = result.id;
//       } else {
//         mapId = result.pid;
//       }
//     }
//   }
//   area.value = {
//     mapId: mapId,
//     value: area_default().value,
//     code: area_default().code
//   };
// });

watch(
  () => props.baseParams,
  (val) => {
    area.value = val.area;
    areaCode.value = val.areaCode;
    startTime.value = val.startTime;
    endTime.value = val.endTime;
    allArea.value = getFullArea({
      code: area.value.code,
      id: areaCode.value,
      value: area.value.value
    });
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
  }
}
</style>

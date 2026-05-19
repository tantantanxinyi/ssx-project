<template>
  <app-panel title="区域汇总统计" class="overview-bottom" title-height="32px">
    <template #top-right>
      <div class="total-top-right">
        <!-- <div class="total-top-right-item">
          <label>区域</label>
          <el-tree-select
            v-model="area"
            :data="areaData"
            :default-expanded-keys="defaultExpandedKeys"
            :props="defaultProps"
            :expand-on-click-node="false"
            value-key="id"
            render-after-expand
            multiple
            collapse-tags
            collapse-tags-tooltip
            show-checkbox
            check-on-click-node
            check-strictly
            clearable
            @check-change="handleCheckChange"
            @node-expand="handleNodeExpand"
            @node-collapse="handleNodeCollapse"
            ref="treeSelectRef"
          />
        </div> -->
        <div class="total-top-right-item">
          <label>负面案例</label>
          <el-select
            v-model="negativeCaseType"
            :multiple="optionsMap.negative_case_type.isMulti"
            collapse-tags
            collapse-tags-tooltip
            clearable
          >
            <el-option
              v-for="(item, index) in optionsMap.negative_case_type.list"
              :key="index"
              :value="item.value"
              :label="item.label"
            />
          </el-select>
        </div>
        <el-button type="primary" @click="reloadData">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
        <el-button
          @click="handleExport"
          :disabled="
            !list.length || !hasMenuPerm(moduleList.srfx.fmal.download)
          "
          >导出</el-button
        >
      </div>
    </template>
    <app-table
      size="large"
      ref="tableRef"
      use-api
      use-page
      use-loading
      :showPage="false"
      layout="total, prev, pager, next, jumper"
      :request-fn="areaSummaryApi"
      :request-params="requestParams"
      @getData="getData"
    >
      <app-table-column label="区域" prop="name"></app-table-column>
      <app-table-column label="咨询总量" prop="totalCount"></app-table-column>
      <app-table-column label="违规总量" prop="illegalCount"></app-table-column>
      <app-table-column
        label="违规总占比"
        prop="illegalRatio"
      ></app-table-column>
      <app-table-column label="坐席总数" prop="seatsCount"> </app-table-column>
      <app-table-column label="违规坐席数" prop="illegalSeatsCount">
        <template #default="{ row }">
          <el-button type="primary" text="text" @click="handleClick(row)">{{
            row.illegalSeatsCount
          }}</el-button>
        </template>
      </app-table-column>
      <app-table-column
        label="违规坐席占比"
        prop="illegalSeatsRatio"
      ></app-table-column>
    </app-table>
  </app-panel>
</template>

<script setup>
import { computed, ref, nextTick, watch } from "vue";
import { areaSummaryApi, downloadAreaSummaryApi } from "@/api/znzj";
import { useStore } from "vuex";
import { flattenTree, formatFullArea, getLastLevelArea } from "@/utils/labels";
import { cloneDeep } from "lodash";
import { aesEncrypt } from "@/utils/safety";
import { useRouter } from "vue-router";
import { useLogin, moduleList } from "@/utils";
import { hasMenuPerm } from "@/utils/perm.js";
const props = defineProps({
  params: {
    type: Object,
    required: true
  },
  optionsMap: {
    type: Object,
    required: true
  }
});

const store = useStore();
const router = useRouter();
const negativeCaseType = ref("");
const orderKey = ref("illegalCount");
const orderType = ref("desc");
const tableRef = ref();
const treeSelectRef = ref();
const expandKeys = ref([]);

const area = ref([]);
const areaData = ref([]);
const defaultExpandedKeys = ref([]);
const defaultProps = {
  children: "children",
  label: "value"
};

const list = ref([]);
const treeList = computed(() => {
  if (useLogin()) {
    return flattenTree(store.state.areaTree.allAreaData, true);
  } else {
    return flattenTree(store.state.areaTree.data, true);
  }
});
const currentCheckedData = ref([]);
const currentLevel = ref("");

const requestParams = computed(() => {
  const { areaLabels: parentArea, ...others } = props.params;
  let areaLabels = parentArea;
  if (area.value.length) {
    const fullAreas = area.value.map((id) => {
      let target = treeList.value.find((item) => item.id === id);
      if (target) {
        return {
          id: target.id,
          pid: target.pid,
          code: target.code,
          value: target.value
        };
      }
    });
    areaLabels = formatFullArea(fullAreas, treeList.value);
  }
  return {
    ...others,
    negativeCaseType: negativeCaseType.value || [],
    areaLabels: areaLabels
  };
});

const currentAreaTree = computed(() => {
  // if (!props.params.areaLabels[0]) {
  //   return [];
  // }
  const parentArea = getLastLevelArea(props.params.areaLabels[0]);
  const { code, value } = parentArea;
  let target = [
    treeList.value.find((item) => {
      return (
        item.code.toString() === code.toString() &&
        item.value.toString() === value
      );
    })
  ];
  return target;
});

const getData = (data) => {
  list.value = data;
};

const reloadData = () => {
  //每次都 需要 重置 页码  所以用reload 而不是 fetch
  //nextTick 是因为 下拉框和 排序 会有延迟
  nextTick(() => {
    tableRef.value.reload();
  });
};

const handleSortChange = ({ prop, order }) => {
  orderKey.value = prop;
  orderType.value =
    order === null ? "" : order === "ascending" ? "asc" : "desc";
  reloadData();
};

const resetData = () => {
  area.value = [];
  currentLevel.value = "";
  expandKeys.value = [];
};

const setTreeItemStatus = (treeData) => {
  treeData.forEach((item) => {
    if (item.children) {
      setTreeItemStatus(item.children);
    }
    //没有层级 就清空 disable状态
    if (!currentLevel.value) {
      item.disabled = false;
    } else if (item.code !== currentLevel.value) {
      //有层级 就将level不同的设置为disabled
      item.disabled = true;
    }
  });
  return treeData;
};
const initTreeData = () => {
  const target = setTreeItemStatus(cloneDeep(currentAreaTree.value));
  if (!target.length) {
    return;
  }
  //expandKeys 上一次展开的节点，重新设置data后 需要还原
  defaultExpandedKeys.value = [target[0].id, ...expandKeys.value];
  areaData.value = target;
};

const handleCheckChange = (data, check) => {
  if (check) {
    currentCheckedData.value.push(data);
  } else {
    currentCheckedData.value = currentCheckedData.value.filter((item) => {
      return item.id !== data.id;
    });
  }
  //第一次选中 设置层级
  if (!currentLevel.value && currentCheckedData.value.length === 1) {
    currentLevel.value = data.code;
    nextTick(() => {
      initTreeData();
    });
  }
  //全不选时 重置层级
  if (currentCheckedData.value.length === 0) {
    currentLevel.value = "";
    nextTick(() => {
      initTreeData();
    });
  }
};

const handleNodeExpand = (data) => {
  expandKeys.value.push(data.id);
};

const handleNodeCollapse = (data) => {
  expandKeys.value = expandKeys.value.filter((item) => {
    return item !== data.id;
  });
};

const getRowAreaLabels = (row) => {
  const { province, city, county } = row;
  if (county !== null) {
    return [
      {
        province,
        city,
        county
      }
    ];
  } else if (city !== null) {
    return [
      {
        province,
        city
      }
    ];
  } else {
    return [
      {
        province
      }
    ];
  }
};

const handleClick = (row) => {
  const areaLabels = getRowAreaLabels(row);
  let data = {
    row: row,
    params: Object.assign({}, requestParams.value, {
      areaLabels
    })
  };

  router.push({
    name: "Seats",
    query: {
      queryParams: aesEncrypt(JSON.stringify(data))
    }
  });
};

const handleReset = () => {
  area.value = "";
  negativeCaseType.value = "";
};

const handleExport = () => {
  downloadAreaSummaryApi("区域汇总统计", requestParams.value);
};

watch(
  () => props.params,
  () => {
    resetData();
    initTreeData();
    reloadData();
  },
  {
    deep: true,
    immediate: true
  }
);
</script>

<style lang="scss" scoped>
.total-top-right {
  display: flex;
  align-items: center;
  &-item {
    margin-right: 10px;
    label {
      font-size: 14px;
      margin-right: 10px;
    }
  }
}
</style>

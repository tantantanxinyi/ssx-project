<template>
  <div v-for="(i, index) in filedtypeData" :key="index">
    <div v-if="useGroup && i.title" class="block-title">
      {{ i.title }}
    </div>
    <el-tree
      v-for="item in i.data"
      :key="item.id"
      :ref="(el) => handleSetTreeRefMap(el, item.id)"
      check-on-click-node
      class="custom-tree"
      :data="[item]"
      :check-strictly="item.isMulti == SELECT_TYPE.Radio"
      v-bind="$attrs"
      show-checkbox
      highlight-current
      node-key="id"
      :expand-on-click-node="false"
      :props="treeProps"
      @check="(data, checkInfo) => onCheck(data, checkInfo, item.id)"
    >
      <template #default="{ data }">
        <span class="el-tree-node__label" :title="data.value">{{
          data.value
        }}</span>
      </template>
    </el-tree>
  </div>
</template>

<script setup>
import { onMounted, ref, watch, computed } from "vue";
import { cloneDeep } from "lodash";
import { useStore } from "vuex";
import {
  flattenTree,
  getLabelsTextes,
  getLabelTags,
  getLabelValuesIncludeParentNameList
} from "@/utils/labels";
const store = useStore();
const emit = defineEmits(["change"]);

/**选择类型 */
const SELECT_TYPE = {
  CheckBox: "1", //多选
  Radio: "0" //单选
};

const props = defineProps({
  /**默认选中的数据 */
  defaultCheckedKeys: {
    type: Array,
    default: () => []
  },
  /**默认配置 */
  defaultProps: {
    type: Object,
    default: () => ({
      children: "children",
      label: "name",
      disabled: (data) => {
        //0 不可选 1 可选
        return data.isMulti === 0;
      }
    })
  },
  disabled: {
    type: Boolean,
    default: false
  },
  /**树id */
  treeId: {
    type: String,
    default: ""
  },
  /**是否加标题 */
  useGroup: {
    type: Boolean,
    default: false
  },
  groupType: {
    type: Array,
    default: () => []
  }
});

/**树数据（全部） */
const treeData = ref([]);

/**带标题树数据（渲染） */
const filedtypeData = ref([]);

/**树的实例集合 */
const treeRefMap = ref([]);

const values = ref([]);

const flattenTreeData = flattenTree(store.state.labelTree.data);

/**
 * 根据isMulti自定义class
 * @param data
 */
const customClass = (data) =>
  SELECT_TYPE.CheckBox == data.isMulti ? "multi-btn" : "radio-btn";

const singleMap = computed(() => {
  let res = [];
  filedtypeData.value.forEach((data) => {
    data = data.data;
    data.forEach((item) => {
      let isMulti = item.isMulti;
      let code = item.code;
      if (isMulti === 0) {
        res.push(code);
      }
    });
  });
  return [...new Set(res)];
});

const treeProps = computed(() => {
  const defaultPropsConfig = props.defaultProps;
  const finalProps = {
    children: defaultPropsConfig.children,
    label: defaultPropsConfig.label,
    class: customClass,
    disabled: (data) => {
      if (props.disabled) {
        return true;
      }
      return defaultPropsConfig.disabled(data);
    }
  };
  return finalProps;
});

/**
 * 监听默认值设置
 */
watch(
  () => [props.defaultCheckedKeys, treeRefMap.value],
  ([checkedKeys, treeRefMaps]) => {
    if (treeRefMaps.length) {
      treeRefMap.value.forEach((treeRef) => {
        treeRef.setCheckedKeys(checkedKeys);
      });
      setValues();
    }
  },
  { deep: true, immediate: true }
);

/**
 * 动态存储treeRef
 * @param el
 */
const handleSetTreeRefMap = (el, index) => {
  treeRefMap.value[index] = el;
};

/**
 * 选择树
 * @param data
 * @param checkeInfo
 * @param id
 */
const onCheck = (data, checkeInfo, id) => {
  const checked =
    !!checkeInfo.checkedKeys.length && checkeInfo.checkedKeys.includes(data.id);
  //单选设置
  if (singleMap.value.includes(data.code)) {
    if (checked) {
      //先全部清空
      treeRefMap.value[id].setCheckedKeys([]);
      treeRefMap.value[id].setCheckedKeys([data.id]);
    } else {
      treeRefMap.value[id].setCheckedKeys([]);
    }
  }
  sendValue();
};

const getValues = () => {
  return values.value;
};

const getTextes = () => {
  return getLabelsTextes(values.value);
};

const getCheckedTags = () => {
  return getLabelTags(values.value);
};

const setValues = () => {
  //将values 存起来   getTextes  getCheckedTags 都需要用  如果每次都取  性能比较差
  values.value = getLabelValuesIncludeParentNameList(
    joinValue(),
    flattenTreeData
  );
};

const sendValue = () => {
  setValues();
  emit("change", values.value);
};

const deleteChildren = (arr) => {
  //一级不传 全部删了
  arr = cloneDeep(arr).filter((item) => {
    return item.pid !== 0;
  });
  const temp = {};
  for (let i = 0; i < arr.length; i++) {
    const node = arr[i];
    temp[node.id] = node;
    if (!node.children) {
      arr.splice(i, 1);
      i--;
    }
  }
  for (let j = 0; j < arr.length; j++) {
    const children = arr[j].children;
    for (let k = 0; k < children.length; k++) {
      let childrenNodes = children[k];
      if (Object.hasOwn(temp, childrenNodes.id)) {
        delete temp[childrenNodes.id];
      }
    }
  }
  let values = Object.values(temp);
  values.forEach((item) => {
    delete item.children;
  });
  return values;
};

const getAllCheckNodes = () => {
  let allCheckedNodes = [];
  treeRefMap.value.forEach((treeRef) => {
    let checkedNodes = treeRef.getCheckedNodes();
    allCheckedNodes = allCheckedNodes.concat(checkedNodes);
  });
  return allCheckedNodes;
};

const joinValue = () => {
  let allCheckedNodes = getAllCheckNodes();
  return deleteChildren(allCheckedNodes);
};

onMounted(() => {
  const data = store.state.labelTree.data;
  treeData.value = data;
  //展示对应的id树
  if (props.treeId) {
    treeData.value = data.filter((item) => item.id == props.treeId);
  }
  //是否加标题数据处理
  if (props.useGroup) {
    filedtypeData.value = [
      { title: "诉求人身份信息", data: [], type: "identity" },
      { title: "诉求内容信息", data: [], type: "content" }
    ];
    //如果加了groupType的约束 只展示对应的group
    if (props.groupType.length) {
      filedtypeData.value = filedtypeData.value.filter((item) => {
        return props.groupType.includes(item.type);
      });
    }
    //如果只有一个分组 标题不要了
    if (filedtypeData.value.length === 1) {
      filedtypeData.value[0].title = "";
    }
    filedtypeData.value.map((item) => {
      item.data = data.filter((i) => i.filedtype == item.type);
    });
  } else {
    filedtypeData.value = [{ title: "", data: treeData.value }];
  }
});

defineExpose({
  getValues,
  getTextes,
  getCheckedTags
});
</script>
<style lang="scss">
.custom-tree {
  background: transparent;
  color: #1b2337;
  font-size: 15px;
  .radio-btn {
    .el-checkbox__inner {
      border-radius: 100%;
      &::after {
        width: 4px;
        height: 4px;
        border-radius: 50%;
        background-color: #fff;
        content: "";
        position: absolute;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%) !important;
        transition: transform 0.15s ease-in;
        opacity: 1;
      }
    }
    .is-disabled {
      .el-checkbox__inner {
        &::after {
          opacity: 0;
        }
      }
      &.is-checked {
        .el-checkbox__inner {
          background-color: #aaa;
          border-color: #aaa;
          &::after {
            opacity: 1;
          }
        }
      }
    }
  }
  .el-tree-node__content {
    height: 31px;
  }
}
.block-title {
  height: 20px;
  display: flex;
  align-items: center;
  line-height: 16px;
  font-size: 14px;
  padding-left: 10px;
  color: rgba(80, 80, 80, 1);
  border-left: 6px solid rgba(64, 124, 255, 1);
  margin: 10px 5px 5px;
  font-weight: bold;
}

:deep(.el-checkbox__input.is-indeterminate .el-checkbox__inner) {
  background-color: #3374eb;
  border-color: #3374eb;
}
:deep(.el-checkbox__input.is-checked .el-checkbox__inner) {
  background-color: #3374eb;
  border-color: #3374eb;
}

.el-tree--highlight-current .el-tree-node.is-current > .el-tree-node__content {
  background-color: transparent;
}
</style>

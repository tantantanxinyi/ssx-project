<template>
  <Chat v-if="question">
    <div>
      您好，我是您的智能AI助理，根据您提供的信息推测您捕捉的热点诉求分析如下：
    </div>
    <div v-if="!loading">
      <div class="flex overflow-hidden">
        <div class="question-describe flex-1 flex">
          <div class="shrink-0">诉求关键点：</div>
          <div class="flex-1 question-describe-core">
            <div
              v-if="!isEdit || disabled"
              class="keyword-text"
              :title="hitKeyword"
            >
              <label v-for="word in hitKeys" :key="word">
                <span>{{ word }}</span>
                <el-icon v-if="!deleteDisabled" @click="handleDelete(word)">
                  <Close
                /></el-icon>
              </label>
            </div>
            <el-input
              v-model="hitKeyword"
              clearable
              v-else
              type="textarea"
              :rows="4"
              @keyup.enter.stop="handleSave"
            />
          </div>
          <div v-if="edit && !disabled" class="shrink-0 edit-btn">
            <img
              src="@/assets/images/edit.png"
              v-if="!isEdit"
              @click="handleEidt"
              class="edit-icon"
            />
            <template v-else>
              <el-icon @click="handleSave"> <Check /></el-icon>
              <el-icon @click="handleCancle" class="close"> <Close /></el-icon>
            </template>
          </div>
        </div>
      </div>
      <ul v-for="(item, index) in tagList" :key="index" class="lable-ul">
        <li v-if="item.value.length">
          <span>{{ item.name }}：</span>
          <div class="values">
            <p v-for="(i, $index) in item.value" :key="$index" :title="i.value">
              {{ i.value }}
            </p>
          </div>
        </li>
      </ul>
      <div class="conversation-bottom" v-if="useReport">
        <div class="total">
          关联度总数：{{ reqLoading ? "加载中..." : total }}
        </div>
        <div class="function-btn">
          <el-button
            type="primary"
            :disabled="disabled || reqLoading || !total"
            @click="makeReport"
          >
            AI生成报告
          </el-button>
        </div>
      </div>
    </div>
    <div v-else style="width: 100%">
      <app-loading />
    </div>
  </Chat>
</template>

<script setup>
import { getHitLabelsAndKeyword } from "@/api/llm";
import { onMounted, ref, computed, watch } from "vue";
import { useStore } from "vuex";
import Chat from "./chat.vue";
import { flattenTree } from "@/utils/labels";
import { area_default } from "@/utils/common";
const emit = defineEmits(["selected", "makeReport", "modifyKeyword"]);
const props = defineProps({
  question: {
    type: String,
    default: ""
  },
  total: {
    type: Number,
    default: 0
  },
  reqLoading: {
    type: Boolean,
    default: false
  },
  disabled: {
    type: Boolean,
    default: false
  },
  deleteDisabled: {
    type: Boolean,
    default: false
  },
  defaultTags: {
    type: Array,
    default: () => []
  },
  useDefaultTags: {
    type: Boolean,
    default: false
  },
  useReport: {
    type: Boolean,
    default: false
  },
  edit: {
    type: Boolean,
    default: true
  }
});

const store = useStore();

const tagList = ref([]);

/**命中关键词 */
const hitKeyword = ref("");

const labels = ref([]);

const loading = ref(false);
const isEdit = ref(false);

const area = ref(area_default().id);
let areaList = ref({
  name: "地域",
  value: []
});
const splitDot = ",";

const templateHitKeyword = ref("");

const treeData = store.state.labelTree.data;
const flattenTreeData = flattenTree(store.state.labelTree.data);

const areaTreeData = computed(() => {
  let data = store.state.areaTree.data;
  return data;
});

const hitKeys = computed(() => {
  if (props.defaultTags && props.useDefaultTags) {
    return props.defaultTags;
  }
  if (!hitKeyword.value) {
    return [];
  }
  return hitKeyword.value.split(splitDot);
});

const fetchData = async () => {
  isEdit.value = false;
  if (!props.question) {
    return;
  }
  loading.value = true;
  const { labelIds, keyword } = await getHitLabelsAndKeyword(props.question);
  labels.value = labelIds;
  hitKeyword.value = keyword;
  areaList.value.value[0] = {
    value: getLabelById(area.value),
    id: area.value
  };
  sendSelected();
  setTagList();
  loading.value = false;
};

const deepFlatData = (arr, newArr = []) => {
  arr.forEach((item) => {
    let { children, ...newItem } = item;
    newArr.push(newItem);
    if (item.children) {
      deepFlatData(item.children, newArr);
    }
  });
  return newArr;
};

const getLabelById = (id) => {
  let res = deepFlatData(areaTreeData.value);
  if (!res.length) {
    return;
  }
  let target = res.find((item) => {
    return item.id === id;
  });
  if (target) {
    return target.value;
  } else {
    return area_default().value;
  }
};

//通过id 找到最大父节点的name
const getTopNameById = (pid) => {
  const findParent = (id) => {
    let parent = flattenTreeData.find((item) => {
      return item.id === id;
    });
    if (parent) {
      if (parent.pid) {
        return findParent(parent.pid);
      } else {
        return parent.value;
      }
    }
  };
  return findParent(pid);
};

const splitHy = (data) => {
  let hy = treeData.find((item) => {
    return item.code === "industry_category_name";
  });
  let childrenIds = (hy.children || []).map((item) => {
    return item.id;
  });
  let mlList = [];
  let dlList = [];
  data.forEach((item) => {
    if (childrenIds.includes(item.id)) {
      mlList.push(item);
    } else {
      dlList.push(item);
    }
  });
  return {
    mlList,
    dlList
  };
};

//按共同的父节点分组
const groupByTopName = (data) => {
  let nameMap = {};
  let res = [];
  data.forEach((item) => {
    let name = getTopNameById(item.pid);
    if (name) {
      if (!nameMap[name]) {
        nameMap[name] = [];
      }
      nameMap[name].push({
        id: item.id,
        value: item.value
      });
    }
  });
  for (let name in nameMap) {
    //修改name
    res.push({
      name,
      value: nameMap[name]
    });
  }
  let hyList = res.find((item) => {
    return item.name === "行业";
  });
  let hyIndex = res.findIndex((item) => {
    return item.name === "行业";
  });
  //可能没有行业
  if (hyIndex > -1) {
    const { mlList, dlList } = splitHy(hyList.value);
    //删除行业
    res.splice(
      hyIndex,
      1,
      {
        name: "行业门类",
        value: mlList
      },
      {
        name: "行业大类",
        value: dlList
      }
    );
  }
  return res;
};

const setTagList = () => {
  let targetData = flattenTreeData.filter((item) => {
    return labels.value.includes(item.id);
  });
  tagList.value = groupByTopName(targetData);
  // if (area.value) {
  //   tagList.value.unshift(areaList.value);
  // }
};

const sendSelected = () => {
  emit("selected", {
    labels: labels.value,
    area: area.value,
    hitKeyword: hitKeyword.value
  });
};

const makeReport = () => {
  emit("makeReport", hitKeyword.value);
};

const handleEidt = () => {
  templateHitKeyword.value = hitKeyword.value;
  isEdit.value = true;
};

const handleSave = () => {
  //如果为空，取暂存的值
  if (!hitKeyword.value.trim()) {
    hitKeyword.value = templateHitKeyword.value;
  }
  isEdit.value = !isEdit.value;
  //移除非中文、数字、字母、中英文逗号的其他字符
  //替换中文逗号为英文逗号
  //按英文逗号分割，并移除空项
  //再用英文逗号拼接
  const arr = hitKeyword.value
    .trim()
    .replace(/[^a-zA-Z0-9\u4e00-\u9fa5，\,]/g, "")
    .replace(/\，/g, splitDot)
    .split(splitDot)
    .filter((item) => {
      return item !== "";
    });
  hitKeyword.value = Array.from(new Set(arr)).join(splitDot);
  //如果值有变化，发送事件，否则不处理
  if (hitKeyword.value !== templateHitKeyword.value) {
    emit("modifyKeyword", hitKeyword.value);
  }
  templateHitKeyword.value = "";
};

const handleDelete = (word) => {
  hitKeyword.value = hitKeys.value
    .filter((item) => {
      return item !== word;
    })
    .join(splitDot);
  emit("modifyKeyword", hitKeyword.value);
};

const handleCancle = () => {
  isEdit.value = !isEdit.value;
  hitKeyword.value = templateHitKeyword.value;
};

onMounted(() => {
  fetchData();
});

watch(
  () => props.question,
  (val) => {
    if (val) {
      fetchData();
    }
  }
);
</script>

<style lang="scss" scoped>
.question-describe {
  background: #f5f5fb;
  border-radius: 8px;
  padding: 10px 13px;
  color: #1b2337;
  font-size: 15px;
  margin: 15px 0;
  align-items: center;
  &-core {
    vertical-align: top;
  }
  .keyword-text {
    width: 100%;
    line-height: 32px;
    display: flex;
    flex-wrap: wrap;
    label {
      line-height: 20px;
      background-color: #3374eb;
      padding: 6px 10px;
      margin: 4px;
      border-radius: 4px;
      color: #fff;
      font-size: 14px;
      .el-icon {
        vertical-align: -2px;
        margin-left: 4px;
        cursor: pointer;
        &:hover {
          color: #ff4949;
        }
      }
    }
  }
  .edit-btn {
    line-height: 32px;
    display: flex;
    align-items: center;
    padding-left: 10px;
    .edit-icon {
      width: 16px;
      cursor: pointer;
    }
    .el-icon {
      cursor: pointer;
      margin: 0 2px;
      color: #3374eb;
      font-size: 16px;
      &.close {
        color: #ff4949;
      }
    }
  }
}
.lable-ul {
  li {
    display: flex;
    margin-bottom: 10px;
    span {
      flex: 0 0 100px;
      font-size: 14px;
    }
    &.hide {
      display: none;
    }
    :deep(.el-radio-button__inner) {
      padding: 4px 9px;
    }
    .values {
      flex: 1;
      min-width: 0;
      p {
        max-width: 150px;
        display: inline-block;
        background: #f5f5fb;
        padding: 0 5px;
        margin-bottom: 5px;
        margin-top: 0;
        color: #555;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    }
  }
}

.conversation-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 10px;
  .total {
    color: #3374eb;
  }
}
</style>

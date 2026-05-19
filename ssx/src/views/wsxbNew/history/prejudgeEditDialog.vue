<template>
  <app-dialog
    v-bind="$attrs"
    title="将诉人群编辑"
    :use-padding="false"
    borderRadius="4px"
    width="600px"
    :before-close="beforeClose"
    @open="handleOpen"
  >
    <div class="pb-[20px]">
      <el-form label-width="180px" size="large">
        <el-form-item
          v-for="item in data"
          :key="item.labelDescr"
          :label="item.labelDescr"
        >
          <div class="w-full flex items-center">
            <el-select
              class="flex-shrink-0 w-[320px]"
              v-model="item.values"
              multiple
              collapse-tags
              collapse-tags-tooltip
              :max-collapse-tags="1"
              @change="handleChange(item)"
            >
              <el-option
                v-for="child in findChildren(item.code)"
                :key="child.value"
                :label="child.value"
                :value="child.value"
              ></el-option>
            </el-select>
            <div
              class="flex-shrink-0 ml-4 border border-solid border-[#dcdfe6] rounded-full cursor-pointer w-4 h-4 flex justify-center items-center transition-all text-[#dcdfe6] hover:text-primary hover:border-primary"
              @click="handleDelete(item)"
            >
              <el-icon><Close /></el-icon>
            </div>
          </div>
        </el-form-item>
      </el-form>

      <div
        v-if="!isAdding"
        @click="handleAdd"
        class="flex justify-center w-[320px] mx-[180px] mt-[32px] h-[36px] items-center text-primary border-dashed border-[#B7D1FF] border cursor-pointer"
      >
        <el-icon><Plus /></el-icon><span class="ml-1">添加</span>
      </div>
      <el-card
        v-if="isAdding"
        class="w-full p-4 border border-solid border-[#ebeef5] rounded-[4px]"
        shadow="never"
      >
        <el-transfer
          v-model="addValue"
          :data="addOptions"
          :titles="['选项', '已选']"
        >
        </el-transfer>
        <div class="flex justify-center mt-4">
          <el-button type="primary" size="small" @click="handleSubmitAdd"
            >完成</el-button
          >
          <el-button type="primary" plain size="small" @click="handleCancleAdd"
            >取消</el-button
          >
        </div>
      </el-card>
      <div class="flex mt-[32px] pl-[180px]">
        <el-button type="primary" class="w-[100px]" @click="handleSave"
          >保存</el-button
        >
        <el-button type="primary" plain class="w-[100px]" @click="handleReset"
          >重置</el-button
        >
      </div>
    </div>
  </app-dialog>
</template>

<script setup>
import { ref, watch, computed, onMounted } from "vue";
import { useStore } from "vuex";
import { flattenTree } from "@/utils/labels";
import { Close, Plus } from "@element-plus/icons-vue";
import { cloneDeep } from "lodash";
const emit = defineEmits(["update-data"]);
const store = useStore();
const props = defineProps({
  data: {
    type: Array,
    default: () => []
  }
});

const data = ref([]);
const storeLabelTree = ref([]);
const labelTree = ref([]);
const isAdding = ref(false);
const addValue = ref([]);
const getLastLevelChildren = (children, pid) => {
  let res = [];
  const find = (children) => {
    children.forEach((item) => {
      if (!item.children || !item.children.length) {
        res.push({
          ...item,
          pid: pid
        });
      } else {
        find(item.children, pid);
      }
    });
  };
  find(children);
  return res;
};

const setStoreLabelTree = () => {
  const data = store.state.labelTree.data2;
  const data2 = cloneDeep(data);
  const hy = data2.find((item) => {
    return item.code === "industry_category_name";
  });
  const hyId = hy.id;
  const hyLast = getLastLevelChildren(hy.children, hyId);
  hy.code = "industry_small_category_name";
  hy.value = "行业小类";
  hy.children = hyLast;
  const sx = data2.find((item) => {
    return item.code === "business_item_first";
  });
  const sxId = sx.id;
  const sxLast = getLastLevelChildren(sx.children, sxId);
  sx.code = "business_item_third";
  sx.children = sxLast;
  const other = data.filter((item) => {
    return (
      item.code !== "industry_category_name" &&
      item.code !== "business_item_first"
    );
  });
  return [...other, hy, sx];
};

const findChildren = (code) => {
  const res = labelTree.value.filter((item) => {
    return code === item.code && (!item.children || !item.children.length);
  });
  return res;
};

const handleAdd = () => {
  addValue.value = [];
  isAdding.value = true;
};

const handleCancleAdd = () => {
  isAdding.value = false;
};

const handleSubmitAdd = () => {
  let res = storeLabelTree.value
    .filter((item) => {
      return addValue.value.includes(item.code) && item.children?.length;
    })
    .map((item) => {
      return {
        code: item.code,
        labelDescr: item.value,
        values: [],
        value: ""
      };
    });
  data.value.push(...res);
  isAdding.value = false;
};

const handleDelete = (item) => {
  data.value = data.value.filter((i) => i.code !== item.code);
};

const handleChange = (item) => {
  const { values } = item;
  item.value = values.join(",");
};

const handleSave = () => {
  emit("update-data", data.value);
};

const handleReset = () => {
  data.value.forEach((item) => {
    item.values = [];
    item.value = "";
  });
};

const handleOpen = () => {
  data.value = cloneDeep(props.data);
};

const beforeClose = (done) => {
  isAdding.value = false;
  addValue.value = [];
  done();
};

const addOptions = computed(() => {
  //返回没有使用过的类型
  let isUsingCode = data.value
    .map((item) => item.code)
    //不让选纳税人状态
    .concat("taxpayer_status");
  return storeLabelTree.value
    .filter((item) => {
      return !isUsingCode.includes(item.code);
    })
    .map((item) => {
      return {
        key: item.code,
        label: item.value
      };
    });
});

onMounted(() => {
  storeLabelTree.value = setStoreLabelTree();
  labelTree.value = flattenTree(storeLabelTree.value, true);
});

watch(
  () => props.data,
  () => {
    data.value = cloneDeep(props.data);
  },
  {
    immediate: true
  }
);
</script>

<style lang="scss" scoped>
:deep(.el-transfer__buttons) {
  padding: 0 10px;
}
:deep(.el-card__body) {
  padding: 0;
}
</style>

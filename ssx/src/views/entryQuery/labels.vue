<template>
  <app-left-panel>
    <div class="entry-query-menu">
      <div class="entry-query-menu-top">
        <span class="entry-query-menu-top-title">{{ title }}</span>
        <a href="javascript:;" @click="handleToggle">
          <img
            src="@/assets/images/eyes.png"
            v-show="menuSwitch"
            class="eyes"
          />
          <img
            src="@/assets/images/return.png"
            v-show="!menuSwitch"
            class="return"
          />
          <span v-show="!menuSwitch">返回</span>
        </a>
      </div>
      <div class="entry-query-menu-tree" v-show="menuSwitch">
        <template v-if="useTemplate">
          <div class="w-full template-select-container">
            <el-select
              v-model="selectedTemplateId"
              placeholder="请选择条件模板"
              clearable
              filterable
              @change="handleTemplateChange"
              @clear="handleClearTemplate"
            >
              <el-option
                v-for="item in templateOptions"
                :key="item.id"
                :value="item.id"
                :label="item.bgTitle"
              >
                <div class="template-option">
                  <span class="template-label">{{ item.bgTitle }}</span>
                  <div class="template-actions">
                    <el-icon @click.stop="handleEdit(item)">
                      <Edit />
                    </el-icon>
                    <el-icon @click.stop="handleDelete(item)">
                      <Delete />
                    </el-icon>
                  </div>
                </div>
              </el-option>
            </el-select>
            <el-button
              plain
              type="primary"
              class="mt-2 save-template-btn"
              @click="handleEdit('')"
              :disabled="!hasSelected"
            >
              <span class="mr-1 template-icon"></span>另存为模板
            </el-button>
          </div>
        </template>
        <app-label-select
          use-group
          :disabled="labelDiasbled"
          :group-type="groupType"
          :default-checked-keys="defaultCheckedKey"
          @change="handleChange"
          ref="labelRef"
        />
      </div>
      <div class="entry-query-menu-info" v-show="!menuSwitch">
        <template v-if="viewCheckedNodes.length">
          <div
            v-for="(item, index) in viewCheckedNodes"
            :key="index"
            class="menu-info-item"
          >
            <div class="menu-info-item-title">
              {{ item.parentNameList.at(-1) }}:
            </div>
            <div class="menu-info-item-detail">{{ item.value }}</div>
          </div>
        </template>
        <app-empty v-else />
      </div>
    </div>
    <LabelsDialog
      ref="labelsDialogRef"
      v-model="templateDialogVisible"
      :item="editingTemplateData"
      :list="templateOptions"
      @submit="handleTemplateSubmit"
    ></LabelsDialog>
  </app-left-panel>
</template>

<script setup>
import { nextTick, ref, watch, computed, onMounted } from "vue";
import { ElMessageBox, ElMessage } from "element-plus";
import LabelsDialog from "./labelsDialog.vue";
import { saveDraft, getReportList, deleteReport } from "@/api/rhfx";
const emit = defineEmits(["change"]);
const props = defineProps({
  defaultCheckedKeys: {
    type: Array,
    default: () => []
  },
  title: {
    type: String,
    default: "定制化捕捉"
  },
  groupType: {
    type: Array,
    default: () => []
  },
  useTemplate: {
    type: Boolean,
    default: false
  },
  labelDiasbled: {
    type: Boolean,
    default: false
  }
});

const defaultCheckedKey = ref(props.defaultCheckedKeys);
const labelRef = ref();
const isAdd = ref(true);
const templateDialogVisible = ref(false);
const selectedTemplateId = ref("");
const editingTemplateData = ref(null);
const labelsDialogRef = ref();
const templateOptions = ref([]);
const menuSwitch = ref(true);
const viewCheckedNodes = ref([]);

const handleDelete = (template) => {
  ElMessageBox.confirm("删除后不可恢复，是否确认删除?", "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning"
  })
    .then(() => {
      deleteReport(template.id).then((_res) => {
        if (selectedTemplateId.value === template.id) {
          selectedTemplateId.value = "";
          handleClearTemplate();
        }
        ElMessage({
          type: "success",
          message: "删除成功"
        });
        getTemplate();
      });
    })
    .catch(() => {});
};

const handleClearTemplate = () => {
  defaultCheckedKey.value = [];
  nextTick(() => {
    handleChange([]);
  });
};

const handleEdit = (item) => {
  if (item) {
    isAdd.value = false;
    editingTemplateData.value = JSON.parse(JSON.stringify(item));
  } else {
    isAdd.value = true;
    editingTemplateData.value = null;
  }
  templateDialogVisible.value = true;
};

const handleTemplateChange = (value) => {
  if (!value) {
    return;
  }
  let node = templateOptions.value.find((item) => item.id === value);
  if (node) {
    defaultCheckedKey.value = node.labels.split(",");
    nextTick(() => {
      handleChange(getValues());
    });
  }
};

const handleTemplateSubmit = (val) => {
  let labels = [];
  if (isAdd.value) {
    labels = getValues()
      .map((item) => item.id)
      .join(",");
  } else {
    labels = editingTemplateData.value.labels;
  }
  let text = isAdd.value ? "新建成功" : "编辑成功";
  let params = {
    id: editingTemplateData.value?.id || "",
    bgTitle: val,
    status: "0",
    businesstype: "5",
    labels: labels
  };
  saveDraft(params).then(async (_res) => {
    templateDialogVisible.value = false;
    ElMessage({
      type: "success",
      message: text
    });
    await getTemplate();
  });
};

const getTemplate = async () => {
  templateOptions.value = [];
  try {
    const res = await getReportList({ businesstype: "5" });
    templateOptions.value = res.data;
  } catch (error) {}
};

const hasSelected = computed(() => {
  return labelRef.value && labelRef.value.getValues().length > 0;
});

const handleToggle = () => {
  menuSwitch.value = !menuSwitch.value;
  //查看文本
  if (menuSwitch.value === false) {
    viewCheckedNodes.value = labelRef.value.getTextes();
  }
};

const handleChange = (labels) => {
  emit("change", labels);
};

const getValues = () => {
  return labelRef.value.getValues();
};

const getTextes = () => {
  return labelRef.value.getTextes();
};

const getCheckedTags = () => {
  return labelRef.value.getCheckedTags();
};

//先却换到文本模式 再打开智能助手的开关
watch(
  () => props.defaultCheckedKeys,
  () => {
    nextTick(() => {
      defaultCheckedKey.value = props.defaultCheckedKeys;
      if (menuSwitch.value === false) {
        viewCheckedNodes.value = labelRef.value.getTextes();
      }
    });
  }
);

onMounted(() => {
  if (props.useTemplate) {
    getTemplate();
  }
});

defineExpose({
  getValues,
  getCheckedTags,
  getTextes
});
</script>

<style lang="scss" scoped>
.entry-query-menu {
  width: 220px;
  height: 100%;
  overflow: hidden;
  &-tree,
  &-info {
    height: calc(100% - 44px);
    overflow: auto;
    margin-top: 10px;
  }
  &-top {
    display: flex;
    &-title {
      flex: 1;
      font-size: 18px;
    }
    a {
      font-size: 14px;
      color: rgb(51, 116, 235);
      display: flex;
      align-items: center;
      line-height: 24px;
    }
    .eyes {
      width: 20px;
    }
    .return {
      width: 14px;
      margin-right: 4px;
    }
  }
}

.template-select-container {
  margin-bottom: 12px;
  .el-select {
    width: 100%;
  }
}

.template-option {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;

  .template-label {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .template-actions {
    display: flex;
    opacity: 0;
    transition: opacity 0.3s;
    .el-icon {
      margin-left: 8px;
      color: var(--el-text-color-secondary);
      cursor: pointer;
      &:hover {
        color: var(--el-color-primary);
      }
    }
  }
}

.el-select-dropdown__item {
  padding: 0 16px 0 16px;
  &:hover {
    background-color: #e1ecff !important;
    .template-actions {
      opacity: 1;
    }
  }
}

.save-template-btn {
  .template-icon {
    display: inline-block;
    width: 12px;
    height: 12px;
    background: url("@/assets/images/tmp-btn.png") no-repeat center;
    background-size: 100%;
  }
  &:focus,
  &:hover {
    .template-icon {
      background: url("@/assets/images/tmp-btn-hover.png") no-repeat center;
      background-size: 100%;
    }
  }
  &:disabled {
    .template-icon {
      opacity: 0.4;
      cursor: not-allowed;
      background: url("@/assets/images/tmp-btn.png") no-repeat center;
      background-size: 100%;
    }
  }
}

.menu-info-item {
  font-size: 14px;
  margin-bottom: 20px;
  &-title {
    font-weight: bold;
    padding: 4px 0;
  }
}
</style>

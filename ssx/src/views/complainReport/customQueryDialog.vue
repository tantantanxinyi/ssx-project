<template>
  <el-dialog
    v-model="visible"
    width="1000"
    center
    :close-on-click-modal="false"
    class="custom-query-dialog"
  >
    <template #header>
      <div class="header">自定义查询</div>
    </template>
    <el-form :model="form" label-width="100px">
      <el-form-item label="时间">
        <app-time-select v-model="params" />
      </el-form-item>

      <el-form-item label="地域">
        <app-area-tree-select
          v-model="area"
          :data="treeData"
          :default-expanded-keys="expandedKeys"
          @change="handleAreaChange"
        />
      </el-form-item>

      <el-form-item label="业务来源">
        <el-select v-model="form.complaint_source_channel" clearable filterable>
          <el-option
            v-for="item in wtkyOptions.children"
            :key="item.id"
            :label="item.value"
            :value="item.value"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="部门条线">
        <el-select v-model="form.department_lines" clearable filterable>
          <el-option
            v-for="item in department_linesOptions.children"
            :key="item.id"
            :label="item.value"
            :value="item.value"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="投诉分类">
        <el-select v-model="form.issue_type" clearable>
          <el-option
            v-for="item in business_item_secondOptions.children"
            :key="item.id"
            :label="item.value"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="涉税业务">
        <el-select v-model="form.tax_business" clearable>
          <el-option
            v-for="item in yjflOptions.children"
            :key="item.id"
            :label="item.value"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="是否满意">
        <el-radio-group v-model="form.satisfaction_rating">
          <el-radio
            v-for="item in mydOptions.children"
            :key="item.id"
            :label="item.value"
            :value="item.code"
          >
            {{ item.value }}
          </el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="handleSubmit">提交</el-button>
        <el-button @click="handleInit">重置</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, onMounted, computed } from "vue";
import { labelTree } from "@/api/tssj";
import { cloneDeep } from "lodash";
import { defaultTimeRange } from "@/hooks/useDate";
import {
  ywlyCode,
  wtlxCode,
  ssywCode,
  bmtxCode,
  mydCode,
  area_default,
  area_all_default
} from "@/utils/common";
import { useStore } from "vuex";

const store = useStore();
const emits = defineEmits(["submit"]);

const visible = ref(false);
const area = ref(area_default().id);
const areaLabels = ref(area_all_default());

const form = ref({
  issue_type: "",
  complaint_source_channel: "",
  department_lines: "",
  tax_business: "",
  solution_evaluation: "",
  satisfaction_rating: ""
});

const startYear = defaultTimeRange().startTime.split("-")[0];

const params = ref({
  startTime: defaultTimeRange().startTime,
  endTime: defaultTimeRange().endTime,
  year: startYear,
  quarter: "",
  month: ""
});

const department_linesOptions = ref([]);
const business_item_secondOptions = ref([]);
const yjflOptions = ref([]);
const mydOptions = ref([]);
const wtkyOptions = ref([]);
const labels = ref([]);

const treeData = computed(() => {
  return store.state.areaTree.data;
});

const expandedKeys = computed(() => {
  if (treeData.value && treeData.value.length == 1) {
    return [treeData.value[0].id];
  }
  return [];
});

const open = () => {
  handleInit();
  visible.value = true;
};

const handleSubmit = () => {
  labels.value = [];
  const formData = cloneDeep(form.value);
  if (formData.solution_evaluation === "all") {
    delete formData.solution_evaluation;
  }
  delete formData.year;
  delete formData.quarter;
  delete formData.month;
  delete formData.timeRange;
  const keys = Object.keys(formData);
  keys.forEach((key) => {
    if (formData[key]) {
      labels.value.push({
        code: key,
        value: formData[key]
      });
    }
  });
  const queryParams = {
    startTime: params.value.startTime,
    endTime: params.value.endTime,
    labels: labels.value.concat(areaLabels.value)
  };
  emits("submit", queryParams);
  visible.value = false;
};

const handleInit = () => {
  form.value = {
    issue_type: "",
    complaint_source_channel: "",
    tax_business: "",
    solution_evaluation: "",
    satisfaction_rating: ""
  };
  params.value = {
    startTime: defaultTimeRange().startTime,
    endTime: defaultTimeRange().endTime,
    year: startYear,
    quarter: "",
    month: ""
  };

  area.value = area_default().id;
  areaLabels.value = area_all_default();
};

const handleAreaChange = (
  _node,
  _parentNode,
  _parentData,
  _fullFormatValue,
  fullFormatValueLabels
) => {
  areaLabels.value = fullFormatValueLabels;
};

onMounted(() => {
  labelTree().then((res) => {
    const data = res.data;
    wtkyOptions.value = data.find((item) => item.code === ywlyCode);
    department_linesOptions.value = data.find((item) => item.code === bmtxCode);
    business_item_secondOptions.value = data.find(
      (item) => item.code === wtlxCode
    );
    yjflOptions.value = data.find((item) => item.code === ssywCode);
    mydOptions.value = data.find((item) => item.code === mydCode);
  });
});

defineExpose({
  open
});
</script>

<style lang="scss" scoped>
.header {
  text-align: left;
  font-size: 18px;
}

:deep(.el-form-item__label) {
  font-size: 16px;
}
</style>

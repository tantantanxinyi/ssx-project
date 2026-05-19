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
    <el-form :model="form" label-width="150px">
      <el-row>
        <el-form-item label="时间">
          <app-time-select v-model="params" />
        </el-form-item>
      </el-row>

      <el-form-item label="地域">
        <app-area-tree-select
          v-model="area"
          :data="treeData"
          :default-expanded-keys="expandedKeys"
          @change="handleAreaChange"
        />
      </el-form-item>

      <el-form-item label="问题来源">
        <el-select v-model="form.question_source" clearable filterable>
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

      <el-form-item label="业务事项">
        <el-select v-model="form.business_item_second" clearable filterable>
          <el-option
            v-for="item in business_item_secondOptions.children"
            :key="item.id"
            :label="item.value"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="意见分类">
        <el-select v-model="form.suggested_classification" clearable>
          <el-option
            v-for="item in yjflOptions.children"
            :key="item.id"
            :label="item.value"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="诉求人身份">
        <el-select v-model="form.demand_personnel_identity" clearable>
          <el-option
            v-for="item in sqrsfOptions.children"
            :key="item.id"
            :label="item.value"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="诉求提及办税渠道">
        <el-select v-model="form.demand_channel" clearable>
          <el-option
            v-for="item in bsqdOptions.children"
            :key="item.id"
            :label="item.value"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="政策举措">
        <el-select
          v-model="form.tax_policy_measure_second"
          clearable
          filterable
        >
          <el-option
            v-for="item in taxPolicyMeasureSecondOptions.children"
            :key="item.id"
            :label="item.value"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="是否办结">
        <el-radio-group v-model="form.solution_evaluation">
          <el-radio label="all">全部</el-radio>
          <el-radio
            v-for="item in bjOptions.children"
            :key="item.id"
            :label="item.value"
            :value="item.code"
          >
            {{ item.value }}
          </el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="联系方式">
        <el-radio-group v-model="form.phone_number">
          <el-radio label="all">全部</el-radio>
          <el-radio
            v-for="item in telOptions.children"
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
import { labelTree } from "@/api/yjjy";
import { cloneDeep } from "lodash";
import {
  telCode,
  wtlyCode,
  bmtxCode,
  ywsxCode,
  bjCode,
  yjflCode,
  demandPersonnelIdentity,
  demandChannel,
  area_default,
  area_all_default,
  taxPolicyMeasureSecond
} from "@/utils/common";
import { defaultTimeRange } from "@/hooks/useDate";
import { useStore } from "vuex";
import { ElMessage } from "element-plus";

const store = useStore();
const emits = defineEmits(["submit", "getData"]);

const visible = ref(false);

const areaLabels = ref(area_all_default());
const form = ref({
  department_lines: "",
  business_item_second: "",
  question_source: "",
  suggested_classification: "",
  demand_personnel_identity: "",
  demand_channel: "",
  solution_evaluation: "all",
  phone_number: "all",
  tax_policy_measure_second: ""
});
const startYear = defaultTimeRange().startTime.split("-")[0];
const params = ref({
  startTime: defaultTimeRange().startTime,
  endTime: defaultTimeRange().endTime,
  year: startYear,
  quarter: "",
  month: ""
});

const open = () => {
  handleInit();
  visible.value = true;
};

const department_linesOptions = ref([]);
const business_item_secondOptions = ref([]);
const yjflOptions = ref([]);
const bjOptions = ref([]);
const telOptions = ref([]);
const wtkyOptions = ref([]);
const sqrsfOptions = ref([]);
const bsqdOptions = ref([]);
const taxPolicyMeasureSecondOptions = ref([]);

const area = ref(area_default().id);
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

const handleSubmit = () => {
  labels.value = [];
  const formData = cloneDeep(form.value);
  if (formData.solution_evaluation === "all") {
    delete formData.solution_evaluation;
  }
  if (formData.phone_number === "all") {
    delete formData.phone_number;
  }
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
  form.value = Object.assign(form.value, {
    department_lines: "",
    business_item_second: "",
    question_source: "",
    suggested_classification: "",
    demand_personnel_identity: "",
    demand_channel: "",
    solution_evaluation: "all",
    phone_number: "all",
    tax_policy_measure_second: ""
  });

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

const getTimeDate = (value) => {
  params.value.startTime = value.startTime;
  params.value.endTime = value.endTime;
};

onMounted(() => {
  labelTree().then((res) => {
    const data = res.data;
    wtkyOptions.value = data.find((item) => item.code === wtlyCode);
    department_linesOptions.value = data.find((item) => item.code === bmtxCode);
    business_item_secondOptions.value = data.find(
      (item) => item.code === ywsxCode
    );
    yjflOptions.value = data.find((item) => item.code === yjflCode);
    bjOptions.value = data.find((item) => item.code === bjCode);
    telOptions.value = data.find((item) => item.code === telCode);
    sqrsfOptions.value = data.find(
      (item) => item.code === demandPersonnelIdentity
    );
    bsqdOptions.value = data.find((item) => item.code === demandChannel);
    taxPolicyMeasureSecondOptions.value = data.find(
      (item) => item.code === taxPolicyMeasureSecond
    );
    emits("getData", department_linesOptions.value);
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

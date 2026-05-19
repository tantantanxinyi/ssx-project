<template>
  <div class="flex justify-between pb-4">
    <div class="flex items-center flex-shrink-0 mr-4">
      <app-sort-tag-group
        :tags="tags"
        v-model="tagValue"
        @change="handleChange"
      ></app-sort-tag-group>
    </div>
    <div class="flex gap-4 items-center flex-wrap">
      <div class="flex gap-4">
        <app-select-popover
          v-model="myd.value"
          :options="queryList.myd"
          label="好差评"
          @change="handleChange"
        />
        <app-select-popover
          v-if="custom"
          v-model="wtlxValue"
          :options="queryList.wtlx"
          label="投诉分类"
          multiple
          @change="handleChange(true)"
        />
        <app-select-popover
          v-model="bmtx.value"
          :options="queryList.bmtx"
          label="部门条线"
          @change="handleChange"
        />
        <app-select-popover
          v-if="custom"
          v-model="ssyw.value"
          :options="queryList.ssyw"
          label="涉税业务"
          @change="handleChange"
        />
      </div>

      <el-dropdown placement="bottom" trigger="click" @command="handleCommand">
        <el-button type="primary" plain :disabled="reportDisabled">
          <el-icon style="margin-right: 4px">
            <Document />
          </el-icon>
          生成报告
        </el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item
              v-for="item in largeModelOptions"
              :key="item.value"
              :command="item.value"
              >{{ item.label }}</el-dropdown-item
            >
          </el-dropdown-menu>
        </template>
      </el-dropdown>

      <el-button
        type="primary"
        plain
        @click="download"
        :disabled="downloadDisabled"
      >
        <el-icon style="margin-right: 4px">
          <Download />
        </el-icon>
        下载
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, toRefs } from "vue";
import { labelTree, downloadList } from "@/api/tssj";
import {
  mydCode,
  wtlxCode,
  ssywCode,
  bmtxCode,
  largeModelOptions
} from "@/utils/common";
const props = defineProps({
  params: {
    type: Object,
    default: () => {}
  },
  custom: {
    type: Boolean,
    default: true
  },
  reportDisabled: {
    type: Boolean,
    default: false
  },
  downloadDisabled: {
    type: Boolean,
    default: false
  },
  detailParams: {
    type: Object,
    default: () => {}
  }
});

const { params, custom } = toRefs(props);
const downloadParams = ref({});

const emit = defineEmits(["change", "getReport"]);

const tags = ref([
  {
    key: "gdkssj",
    title: "时间"
  }
]);

const tagValue = ref({
  key: props.params?.orderKey || "gdkssj",
  type: props.params?.orderType || "desc"
});

const myd = ref({ code: mydCode, value: "" });
const wtlx = ref({ code: wtlxCode, value: "" });
const ssyw = ref({ code: ssywCode, value: "" });
const bmtx = ref({ code: bmtxCode, value: "" }); // 部门条线
const wtlxValue = ref([]);
const subKey = ref("");

const queryList = ref({
  myd: [],
  wtlx: [],
  ssyw: []
});

const handleCommand = (index) => {
  if (props.reportDisabled) {
    return;
  }
  getReport(index);
};

const handleChange = (flag) => {
  //是否需要更新意见分类 临时处理方案
  if (flag) {
    wtlx.value = wtlxValue.value.map((item) => ({
      code: wtlxCode,
      value: item
    }));
  }
  const filterLabel = [
    ...defaultLabel.value,
    myd.value,
    ...wtlx.value,
    bmtx.value,
    ssyw.value
  ].filter((item) => {
    return item.value;
  });

  const data = {
    startTime: params.value.startTime,
    endTime: params.value.endTime,
    labels: filterLabel,
    subKey: subKey.value,
    orderKey: tagValue.value.key,
    orderType: tagValue.value.type
  };
  downloadParams.value = data;
  emit("change", data);
};

const getQuery = async () => {
  try {
    const res = await labelTree();
    const data = res.data;

    const codes = [
      {
        code: mydCode,
        key: "myd"
      },
      {
        code: wtlxCode,
        key: "wtlx"
      },
      {
        code: ssywCode,
        key: "ssyw"
      },
      { code: bmtxCode, key: "bmtx" }
    ];

    const defaultOption = { name: "请选择", value: "" };
    const map = {};
    codes.forEach(({ code, key }) => {
      const target = data.find((dt) => dt.code === code);
      map[key] = [defaultOption].concat(
        (target?.children || []).map((cd) => ({
          name: cd.value,
          value: cd.value
        }))
      );
    });

    queryList.value = map;
  } catch (error) {
    console.error("获取查询数据时出错:", error);
  }
};

const download = () => {
  const labels = downloadParams.value.labels.concat(
    props.detailParams?.labels || []
  );
  const params = Object.assign({}, downloadParams.value, {
    labels: labels
  });
  downloadList("投诉详情", params);
};

const getReport = (type) => {
  emit("getReport", type);
};
const defaultLabel = ref([]);

watch(
  () => params.value,
  () => {
    if (params.value.labels) {
      let wtlxArr = [];
      params.value.labels.forEach((item) => {
        if (item.code == mydCode) {
          myd.value = item;
        } else if (item.code == wtlxCode) {
          //wtlx.value = item;
          wtlxArr.push(item);
        } else if (item.code == ssywCode) {
          ssyw.value = item;
        } else if (item.code === bmtxCode) {
          bmtx.value = item;
        }
      });
      wtlx.value = wtlxArr;
      wtlxValue.value = wtlxArr.map((item) => item.value);
      defaultLabel.value = params.value.labels.filter(
        (item) =>
          item.code != mydCode &&
          item.code != wtlxCode &&
          item.code != ssywCode &&
          item.code != bmtxCode
      );
    }
    downloadParams.value = params.value;
  },
  {
    immediate: true,
    deep: true
  }
);

onMounted(() => {
  getQuery();
});
</script>

<style lang="scss" scoped></style>

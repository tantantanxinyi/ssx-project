<template>
  <div class="flex justify-between pb-4" style="min-height: 56px">
    <div class="flex items-center flex-shrink-0 mr-4">
      <app-sort-tag-group
        :tags="tags"
        v-model="tagValue"
        @change="handleChange"
      ></app-sort-tag-group>

      <el-switch
        v-if="custom"
        v-model="isTogether"
        size="large"
        inline-prompt
        active-text="聚合"
        inactive-text="未聚合"
        class="custom-switch"
        @change="handleSwitch"
      />
    </div>
    <div class="flex gap-4 items-center flex-wrap justify-end">
      <div class="flex gap-4" v-if="!custom">
        <app-select-popover
          v-model="blzt.value"
          :options="queryList.blzt"
          label="办理状态"
          @change="handleChange"
        />
        <app-select-popover
          v-model="bmtx.value"
          :options="queryList.bmtx"
          label="部门条线"
          @change="handleChange"
        />
        <app-keywords-popover
          v-model="subKey"
          @change="handleChange"
        ></app-keywords-popover>
      </div>
      <div v-else>
        <div class="flex gap-4 flex-wrap" v-if="!isTogether">
          <app-select-popover
            v-model="sqrsf.value"
            :options="queryList.sqrsf"
            label="诉求人身份"
            @change="handleChange"
          />
          <app-select-popover
            v-model="bsqd.value"
            :options="queryList.bsqd"
            label="诉求提及办税渠道"
            @change="handleChange"
          />

          <app-select-popover
            v-model="blzt.value"
            :options="queryList.blzt"
            label="办理状态"
            @change="handleChange"
          />
          <app-select-popover
            v-model="ywsx.value"
            :options="queryList.ywsx"
            label="业务事项"
            @change="handleChange"
          />
          <app-select-popover
            v-model="yjflValue"
            :options="queryList.yjfl"
            multiple
            label="意见分类"
            @change="handleChange(true)"
          />
          <app-select-popover
            v-model="bmtx.value"
            :options="queryList.bmtx"
            label="部门条线"
            @change="handleChange"
          />
          <app-keywords-popover
            v-model="subKey"
            @change="handleChange"
          ></app-keywords-popover>
        </div>
        <div class="flex gap-4" v-else>
          <app-select-popover
            v-model="ywsx.value"
            :options="queryList.ywsx"
            label="业务事项"
            @change="handleChange"
          />
          <app-select-popover
            v-model="yjflValue"
            :options="queryList.yjfl"
            multiple
            label="意见分类"
            @change="handleChange(true)"
          />
        </div>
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
        <el-icon>
          <Download />
        </el-icon>
        下载
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, toRefs } from "vue";
import { labelTree, downloadList } from "@/api/yjjy";
import {
  blztCode,
  ywsxCode,
  yjflCode,
  bmtxCode,
  demandPersonnelIdentity,
  demandChannel,
  largeModelOptions
} from "@/utils/common";
import { checkReportLimit } from "@/api/rdbz";

const props = defineProps({
  params: {
    type: Object,
    default: () => ({})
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
  }
});

const { params } = toRefs(props);

const emit = defineEmits(["change", "getReport"]);

const tags = ref([
  {
    key: "sql",
    title: "时间"
  }
]);

const tagValue = ref({
  key: props.params?.orderKey || "",
  type: props.params?.orderType || "desc"
});

const handleTagsOpts = () => {
  if (isTogether.value) {
    tags.value = [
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

    tagValue.value = {
      key: "sql",
      type: "desc"
    };
  } else {
    tags.value = [
      {
        key: "sql",
        title: "时间"
      }
    ];

    tagValue.value = {
      key: "sql",
      type: "desc"
    };
  }
};

const isTogether = ref(false);

const downloadParams = ref({});

const subKey = ref("");

const queryList = ref({
  blzt: [], // 办理状态
  ywsx: [], // 业务事项
  yjfl: [], // 意见分类
  bmtx: [], // 部门条线
  sqrsf: [], // 诉求人身份
  bsqd: [] // 诉求提及办税渠道
});

const blzt = ref({ code: blztCode, value: "" }); // 办理状态
const ywsx = ref({ code: ywsxCode, value: "" }); // 业务事项
const yjfl = ref([{ code: yjflCode, value: "" }]); // 意见分类
const bmtx = ref({ code: bmtxCode, value: "" }); // 部门条线
const sqrsf = ref({ code: demandPersonnelIdentity, value: "" }); // 诉求人身份
const bsqd = ref({ code: demandChannel, value: "" }); // 诉求提及办税渠道
const yjflValue = ref([]);
const handleChange = (flag) => {
  //是否需要更新意见分类 临时处理方案
  if (flag) {
    yjfl.value = yjflValue.value.map((item) => ({
      code: yjflCode,
      value: item
    }));
  }
  const filterLabel = [
    ...defaultLabel.value,
    blzt.value,
    ywsx.value,
    ...yjfl.value,
    bmtx.value,
    sqrsf.value,
    bsqd.value
  ].filter((item) => item.value);

  const data = {
    startTime: params.value.startTime,
    endTime: params.value.endTime,
    labels: filterLabel,
    subKey: subKey.value,
    orderKey: tagValue.value.key,
    orderType: tagValue.value.type
  };
  downloadParams.value = data;
  emit("change", {
    data,
    isTogether: isTogether.value
  });
};

const getQuery = async () => {
  try {
    const res = await labelTree();
    const data = res.data;

    const codes = [
      { code: blztCode, key: "blzt" },
      { code: ywsxCode, key: "ywsx" },
      { code: yjflCode, key: "yjfl" },
      { code: bmtxCode, key: "bmtx" },
      { code: demandPersonnelIdentity, key: "sqrsf" },
      { code: demandChannel, key: "bsqd" }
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

const handleSwitch = () => {
  handleTagsOpts();
  handleChange();
};

const download = () => {
  downloadList("工单详情", downloadParams.value);
};

const defaultLabel = ref([]);

const handleCommand = async (index) => {
  await checkReportLimit();
  emit("getReport", index);
};

watch(
  () => params.value,
  () => {
    if (!props.custom) {
      params.value.labels.forEach((item) => {
        if (item.code == blztCode) {
          blzt.value = item;
        } else if (item.code == bmtxCode) {
          bmtx.value = item;
        }
      });
      defaultLabel.value = params.value.labels.filter(
        (item) => item.code != blztCode && item.code != bmtxCode
      );
    } else {
      let yjflArray = [];
      params.value.labels.forEach((item) => {
        if (item.code === blztCode) {
          blzt.value = item;
        } else if (item.code === ywsxCode) {
          ywsx.value = item;
        } else if (item.code === yjflCode) {
          //20251209 改成多选
          yjflArray.push(item);
        } else if (item.code === bmtxCode) {
          bmtx.value = item;
        } else if (item.code === demandPersonnelIdentity) {
          sqrsf.value = item;
        } else if (item.code === demandChannel) {
          bsqd.value = item;
        }
      });
      yjfl.value = yjflArray;
      yjflValue.value = yjflArray.map((item) => item.value);
      defaultLabel.value = params.value.labels.filter(
        (item) =>
          item.code != blztCode &&
          item.code != ywsxCode &&
          item.code != yjflCode &&
          item.code != bmtxCode &&
          item.code != demandPersonnelIdentity &&
          item.code != demandChannel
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

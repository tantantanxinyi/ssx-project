<template>
  <div class="file-comparison">
    <el-form :model="form">
      <el-form-item label-position="left">
        <template #label>
          <span class="label">比对文件</span>
        </template>
        <el-select
          v-model="form.file"
          clearable
          filterable
          placeholder="请选择比对文件"
          style="width: 500px"
          @change="handleChange"
        >
          <el-option
            v-for="item in compareFileList"
            :key="item.id"
            :label="item.title"
            :value="item.title"
          />
        </el-select>
      </el-form-item>
    </el-form>
    <div v-if="!isAlive && tableData.length">
      <div class="tips">
        <p v-if="tableHeader.length">
          以下是{{ tableHeader[1] }}与{{
            tableHeader[2]
          }}的主要区别，以表格形式呈现：
        </p>
      </div>
      <div class="table">
        <div class="table-header">
          <p v-for="(item, index) in tableHeader" :key="index">{{ item }}</p>
        </div>
        <div class="table-body">
          <div
            v-for="(item, index) in tableData"
            :key="index"
            class="table-body-th"
          >
            <p>{{ item[0] }}</p>
            <p>{{ item[1] }}</p>
            <p v-if="tableHeader[2]">{{ item[2] }}</p>
          </div>
        </div>
      </div>
      <div class="file-review-tips">{{ tips }}</div>
      <div>
        <app-marked
          :content="'综上所述：' + summary.join('')"
          :loading="summaryLoading"
        />
      </div>
    </div>
    <app-loading v-if="isAlive" height="calc(100% - 50px)" />
    <app-empty v-if="!isAlive && !tableData.length" class="empty" />
  </div>
</template>

<script setup>
import { nextTick, ref, watch } from "vue";
import {
  getPromptTaxFileCompare,
  getPromptTaxFileCompareSummary
} from "@/api/prompt";
import { send, RoleMap, stopOutPut } from "@/hooks/useWebSocket";
const props = defineProps({
  params: {
    type: Object,
    required: true
  },
  compareFileList: {
    type: Array,
    required: true
  }
});
const form = ref({
  file: ""
});
const tableHeader = ref([]);
const tableData = ref([]);
const tips = ref("");
const returnContentes = ref([]);
const summary = ref([]);
const isAlive = ref(false);
const summaryLoading = ref(false);
const handleChange = async (content) => {
  if (content) {
    stopOutPut();
    isAlive.value = true;
    tableData.value = [];
    tableHeader.value = [];
    const template = await getPromptTaxFileCompare(
      props.params.mainTitle,
      form.value.file
    );
    console.log(template);
    returnContentes.value = [];
    send(template, (res) => {
      returnContentes.value.push(res.content);
      if (res.header?.status === 2) {
        isAlive.value = false;
        nextTick(() => {
          getTaxFileCompareSummary();
        });
      }
    });
  } else {
    tableData.value = [];
    tableHeader.value = [];
    returnContentes.value = [];
    isAlive.value = false;
    stopOutPut();
  }
};

const getTaxFileCompareSummary = async () => {
  let template = await getPromptTaxFileCompareSummary(
    props.params.mainTitle,
    form.value.file
  );
  console.log(template);
  summaryLoading.value = true;
  summary.value = [];
  send(template, (res) => {
    summary.value.push(res.content);
    if (res.header?.status === 2) {
      summaryLoading.value = false;
      stopOutPut();
    }
  });
};

function convertMarkdownTableToJSON(markdown) {
  let lastIndex = markdown.lastIndexOf("|");
  let startIndex = markdown.indexOf("|");
  let pre = markdown.slice(startIndex > -1 ? startIndex : 0, lastIndex + 1);
  let rows = pre
    .split("\n")
    .filter((item) => {
      return item.indexOf("--") < 0;
    })
    .map((item) => {
      return item
        .split("|")
        .slice(1, -1)
        .map((cell) => cell.trim().replace(/\*/g, "").replace(/\//g, ""));
    });
  rows = rows.filter((item) => item && item.length);
  if (rows && rows.length) {
    tableHeader.value = rows[0];
    tableData.value = rows.slice(1);
    tips.value = markdown
      .slice(lastIndex + 1)
      .replace(/\n/g, "")
      .replace(/\-/g, "")
      .replace(/\*/g, "")
      .replace(/#/g, "");
  }
}

watch(
  () => isAlive.value,
  (val) => {
    if (!val) {
      stopOutPut();
      convertMarkdownTableToJSON(returnContentes.value.join(""));
    }
  }
);
</script>

<style lang="scss" scoped>
.file-comparison {
  height: 100%;
  overflow: auto;
  font-size: 15px;
  .label {
    color: rgb(27, 35, 55);
    font-size: 15px;
  }
  .tips {
    margin-bottom: 8px;
  }
  .empty {
    height: calc(100% - 50px);
  }
  .file-review-tips {
    //text-indent: 2em;
    margin-bottom: 20px;
  }
  .table {
    width: 100%;
    height: 100%;
    margin: 16px 0;
    p {
      flex: 1;
      margin-right: 10px;
      display: flex;
      word-break: break-all;
      align-items: center;
      justify-content: center;
    }
    .table-header {
      display: flex;
      p {
        min-height: 60px;
        font-weight: 600;
        padding: 8px;
        background-color: #d8e6ff;
        border-top-left-radius: 8px;
        border-top-right-radius: 8px;
        &:first-child {
          width: 120px;
          flex: 0 0 120px;
        }
        &:last-child {
          margin-right: 0px;
        }
      }
    }
    .table-body {
      &-th {
        display: flex;
        justify-content: center;
        p {
          padding: 16px;
          background-color: #f4f5fe;

          &:first-child {
            width: 120px;
            flex: 0 0 120px;
            text-align: center;
          }
          &:last-child {
            margin-right: 0px;
          }
        }
        &:last-child {
          p {
            border-bottom-left-radius: 8px;
            border-bottom-right-radius: 8px;
          }
        }
      }
    }
  }
}
</style>

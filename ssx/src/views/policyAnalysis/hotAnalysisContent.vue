<template>
  <div class="warpper">
    <div class="left">
      <Labels
        title="定制化查询"
        :group-type="['identity']"
        ref="labelRef"
        :default-checked-keys="defaultCheckedKeys"
        @change="handleChange"
      />
    </div>
    <div class="right">
      <div class="content">
        <div class="hot">
          <app-panel
            title="热点诉求TOP10"
            class="top-panel"
            :loading="loading"
            :empty="!hotList.length"
          >
            <app-table
              :data="hotList"
              size="large"
              ref="tableRef"
              @row-click="handleRowClick"
              highlight-current-row
            >
              <app-table-column type="index" label="排名" :width="60">
                <template #default="{ index }">
                  {{ index + 1 }}
                </template>
              </app-table-column>
              <app-table-column
                prop="hotQuestion"
                label="诉求描述"
                align="center"
              >
                <template #default="scope">
                  <div class="text-left" style="cursor: pointer">
                    {{ scope.row.hotQuestion }}
                  </div>
                </template>
              </app-table-column>
              <app-table-column
                prop="count"
                label="诉求量"
                :width="100"
                align="center"
              />
              <app-table-column
                prop="countRate"
                label="变化"
                :width="120"
                align="center"
              >
                <template #default="scope">
                  <app-bhl :text="scope.row.countRate" />
                </template>
              </app-table-column>
            </app-table>
          </app-panel>
        </div>
        <div class="info">
          <div class="search">
            <app-time-popover
              class="search-right-item"
              v-model:startTime="startTime"
              v-model:endTime="endTime"
              @change="() => setParams()"
            />
            <app-area-popover
              class="search-right-item"
              v-model="areaCode"
              @change="handleAreaChange"
            />
            <el-button
              class="report-button"
              type="primary"
              plain
              @click="showReport"
            >
              <span class="mr-2 report-icon"></span>
              生成推送策略
            </el-button>
          </div>
          <div class="info-panel">
            <app-panel title="参考答案" :loading="loading">
              <app-ai-answer>
                <div class="txt">
                  <app-marked
                    :content="answer"
                    :loading="loading2"
                    :error="false"
                    :use-default-style="false"
                  />
                </div>
              </app-ai-answer>
            </app-panel>
            <app-panel title="参考文档" :loading="loading">
              <app-ai-answer>
                <div class="txt" v-if="basis.length">
                  <a
                    href="javascript:;"
                    v-for="(b, index) in basis"
                    :key="index"
                    @click="preview(b)"
                  >
                    <span>{{ index + 1 }}. </span><span>{{ b.docName }}</span>
                  </a>
                </div>
                <div v-else>
                  <app-loading v-if="loading2" />
                  <app-empty v-else />
                </div>
              </app-ai-answer>
            </app-panel>
            <app-panel title="原因分析" :loading="loading">
              <app-ai-answer>
                <div class="txt" ref="causeRef">
                  <app-marked
                    :content="hotCommonCause"
                    :loading="false"
                    :error="false"
                    :use-default-style="false"
                  />
                </div>
              </app-ai-answer>
            </app-panel>
          </div>
        </div>
        <div class="file">
          <app-panel title="文件分析">
            <div class="pad">
              <div class="txt" ref="fileRef">
                <app-marked
                  :content="(dsData.content || []).join('')"
                  :loading="dsData.loading"
                  :error="dsData.error"
                  :error-message="dsData.errorMessage"
                  :scroll-root="fileRef"
                  :use-default-style="false"
                />
              </div>
            </div>
          </app-panel>
        </div>
      </div>
    </div>
    <PdfPreview v-model="visible" :src="pdfUrl" :title="pdfTitle" />
  </div>
</template>

<script setup>
import { onMounted, ref, watch, nextTick } from "vue";
import Labels from "@/views/entryQuery/labels.vue";
import PdfPreview from "./pdfPreview.vue";
import { getArea } from "@/utils/labels";
import {
  top10HotQuestionApi,
  tcsrInteractionApi,
  previewPdfByDocIdApi
} from "@/api/zcfx";
import { getPromptHotAnalysis } from "@/api/prompt";
import { stopOutPut } from "@/hooks/useWebSocket";
import { ElMessageBox, ElLoading } from "element-plus";
import { useAi } from "@/hooks/useAi";

const emit = defineEmits(["show-report"]);
const props = defineProps({
  params: {
    type: Object,
    default: () => ({})
  }
});
const defaultNsrztId = 73;
const defaultCheckedKeys = ref([defaultNsrztId]);
const newParams = ref({});
const startTime = ref(props.params.startTime);
const endTime = ref(props.params.endTime);
const paramsLabels = props.params.labels || [];
const measuresName = props.params.measuresName || [];
//通过areaCode 赋值
const area = ref(getArea(paramsLabels));
const areaCode = ref(area.value.id);
const hotList = ref([]);
const labels = ref([]);
const loading = ref(false);
const hotCommonCause = ref("");
const labelRef = ref();
const currentIndex = ref(-1);
const answer = ref("");
const basis = ref([]);
const visible = ref(false);
const pdfUrl = ref("");
const pdfTitle = ref("");
const loading2 = ref(false);
const tableRef = ref();
const fileRef = ref();
const loading3 = ref(false);
const fileAnalysis = ref([]);

const dsData = ref({});

const handleChange = (val) => {
  labels.value = val;
  setParams();
};

const setParams = () => {
  //需要等待labels赋值完成
  nextTick(() => {
    const measuresLabels = measuresName.map((item) => {
      return {
        code: "tax_policy_measure_second",
        value: item
      };
    });
    const treeLabels = labelRef.value.getValues().map((item) => {
      return {
        code: item.code,
        value: item.value
      };
    });
    newParams.value = {
      startTime: startTime.value,
      endTime: endTime.value,
      labels: [area.value]
        .concat(measuresLabels)
        .concat(labels.value)
        .concat(treeLabels)
    };
  });
};

const handleAreaChange = (node, _parent) => {
  area.value = {
    code: node.code,
    id: node.id,
    value: node.value
  };
  setParams();
};

const showReport = () => {
  let values = labelRef.value.getValues();
  let nsrztList = values.filter((item) => {
    return item.code === "taxpayer_status";
  });
  if (nsrztList.length === 1 && nsrztList[0].id === defaultNsrztId) {
    emit("show-report", {
      hotList: hotList.value.slice(0, 5),
      labelTextes: labelRef.value.getTextes()
    });
  } else {
    ElMessageBox.alert("纳税人状态需选择正常状态", "提示");
  }
};

const clear = () => {
  answer.value = "";
  basis.value = [];
  hotCommonCause.value = "";
};

const getHotList = async () => {
  loading.value = true;
  currentIndex.value = -1;
  clear();
  try {
    const { data } = await top10HotQuestionApi(newParams.value);
    hotList.value = data || [];
    currentIndex.value = 0;
    getFileAnalysis();
    nextTick(() => {
      hotList.value.length &&
        tableRef.value.getInstance().setCurrentRow(hotList.value[0]);
    });
  } catch (e) {
    console.log(e);
  } finally {
    loading.value = false;
  }
};

const handleRowClick = (row) => {
  currentIndex.value = hotList.value.indexOf(row);
};

const getSingleDataInfo = async () => {
  clear();
  const row = hotList.value[currentIndex.value];
  if (!row) return;
  hotCommonCause.value = row.hotCommonCause.replace(/\n/g, "<br/>");
  const txt = row.hotQuestion;
  loading2.value = true;
  let instance = ElLoading.service({ fullscreen: true, text: "数据加载中..." });
  try {
    const { data } = await tcsrInteractionApi(txt);
    if (data) {
      const { content, docSource } = data;
      if (content && docSource) {
        answer.value = content.replace(/\n/g, "<br/>");
        basis.value = docSource;
      }
    }
  } catch (e) {
    console.log(e);
  } finally {
    loading2.value = false;
    instance.close();
  }
};

const getFileAnalysis = async () => {
  stopOutPut();
  fileAnalysis.value = [];
  const txt = hotList.value.map((item) => {
    return item.hotQuestion;
  });
  const template = await getPromptHotAnalysis(props.params.mainTitle, txt);
  dsData.value = useAi(template);
};

const preview = async (item) => {
  const { docId, docName } = item;
  const index = docName.lastIndexOf(".");
  const title = docName.substring(0, index);
  const { url } = await previewPdfByDocIdApi(title, docId);
  if (url) {
    pdfUrl.value = url;
    pdfTitle.value = title;
    visible.value = true;
  }
};

onMounted(() => {
  setParams();
});

watch(
  () => newParams.value,
  () => {
    getHotList();
  }
);

watch(
  () => currentIndex.value,
  () => {
    getSingleDataInfo();
  }
);
</script>

<style lang="scss" scoped>
.warpper {
  width: 100%;
  height: 100%;
  display: flex;
  .left {
    width: 260px;
    background-color: #fff;
    border-radius: 20px;
  }
  .right {
    flex: 1;
    display: flex;
    flex-direction: column;
    background-color: #fff;
    border-radius: 20px;
    margin-left: 20px;
    padding: 20px;
    position: relative;
    .content {
      flex: 1;
      display: flex;
      overflow: auto;
      flex-wrap: wrap;
      .hot,
      .info {
        width: calc(50% - 10px);
      }
      .file {
        width: 100%;
        margin-top: 20px;
        .txt {
          min-height: 100px;
          max-height: 99999px;
        }
      }

      .hot {
        margin-right: 20px;
        .top-panel {
          height: 100%;
          :deep(.app-panel-body) {
            min-height: calc(100% - 44px);
            overflow: hidden;
          }
        }
      }
      .info-panel {
        min-height: calc(100% - 44px);
        display: flex;
        flex-direction: column;
        gap: 21px;
      }
    }
    .pad {
      padding: 10px 15px;
      width: 100%;
      border: 1px solid #cbd2dd;
      border-radius: 4px;
    }
    .txt {
      min-height: 120px;
      max-height: 240px;
      overflow: auto;
      line-height: 24px;
      font-size: 14px;
      a {
        display: inline-block;
        &:hover {
          color: #409eff;
        }
      }
    }
    .search {
      margin-bottom: 12px;
      width: 100%;
      height: 32px;
      display: flex;
      justify-content: flex-end;
      align-items: center;
      z-index: 9999;
      background-color: #fff;
      :deep(.search-right-item) {
        margin-right: 20px;
      }
    }
  }

  .report-button {
    .report-icon {
      display: inline-block;
      width: 14px;
      height: 14px;
      background: url("@/assets/images/report.png") no-repeat center;
      background-size: 100%;
    }
    &:hover {
      .report-icon {
        background: url("@/assets/images/report_hover.png") no-repeat center;
        background-size: 100%;
      }
    }
  }
}

:deep(.color-red) {
  color: #f00;
}
</style>

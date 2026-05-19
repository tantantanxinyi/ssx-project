<template>
  <div class="hot-analysis-report">
    <app-report
      :doc-title="rerpotTitle"
      :html="html"
      v-bind="$attrs"
      @save="handleSave"
    >
      <app-report-item>
        <template #title>一、业务描述</template>
        <!-- <app-marked :content="desc" /> -->
        <app-marked
          :error="dsData.error"
          :content="dsData.content"
          :loading="dsData.loading"
          :error-message="dsData.errorMessage"
        />
      </app-report-item>
      <app-report-item>
        <template #title>二、诉求分析</template>
        <p>
          该政策/文件经大模型数据统计（或大模型预测分析）共涉及热点诉求{{
            hotList.length
          }}个：
        </p>
        <div
          v-for="(hot, index) in hotList"
          :key="hot.hotId"
          style="margin-bottom: 20px"
        >
          <h3 style="margin-bottom: 10px">
            （{{ toChinesNum(index + 1) }}）{{ hot.hotQuestion }}
          </h3>
          <p
            v-if="!hot.loading"
            class="base"
            v-html="
              `答复：${hot.base ? hot.base.replace(/\n/g, '<br />') : ''}`
            "
          ></p>
          <app-loading v-else />
        </div>
      </app-report-item>
      <app-report-item>
        <template #title>三、推送策略</template>
        <p>
          各省结合本地实际情况，根据大模型统计数据，结合该政策/文件的高频诉求，开展精准推送。
        </p>
        <table>
          <tbody>
            <tr>
              <td style="width: 150px">任务名称</td>
              <td class="text-left">
                关于 {{ docTitle }} 政策/文件问题的办理提示/政策答疑
              </td>
            </tr>
            <tr>
              <td>任务类型</td>
              <td class="text-left">
                <div class="app-report-tips">
                  温馨提示：以下内容请自行编辑修改
                </div>
                <div>人工推送</div>
              </td>
            </tr>
            <tr>
              <td>触发条件</td>
              <td class="text-left">--</td>
            </tr>
            <tr>
              <td>推送对象</td>
              <td class="text-left">
                <div>【跨区财产税主体登记标志】：否</div>
                <template v-if="labelTextes.length">
                  <div v-for="(label, index) in labelTextes" :key="index">
                    【{{ label.parentNameList.at(-1) }}】:
                    {{ label.value }}
                  </div>
                </template>
                <template v-else>
                  <span>-</span>
                </template>
              </td>
            </tr>
            <tr>
              <td>接收人员身份</td>
              <td class="text-left">
                法定代表人（仅个体选择对法定代表人推送）、财务负责人、办税员
              </td>
            </tr>
            <tr>
              <td>推送渠道</td>
              <td class="text-left">
                <div class="app-report-tips">
                  温馨提示：以下内容请自行编辑修改
                </div>
                <div>
                  电子税务局、征纳互动、微信号、短信等，由各省根据本地情况结合人员身份合理选择
                </div>
              </td>
            </tr>
            <tr>
              <td>任务总推送次数</td>
              <td class="text-left">
                <div class="app-report-tips">
                  温馨提示：以下内容请自行编辑修改
                </div>
                <div>同一接收人员仅一次</div>
              </td>
            </tr>
            <tr>
              <td>周期</td>
              <td class="text-left">
                <div class="app-report-tips">
                  温馨提示：以下内容请自行编辑修改
                </div>
                <div>每月征期前</div>
              </td>
            </tr>
            <tr>
              <td>执行时间</td>
              <td class="text-left">
                <div class="app-report-tips">
                  温馨提示：以下内容请自行编辑修改
                </div>
                <div>9:00-18:00</div>
              </td>
            </tr>
            <tr>
              <td>有效期起</td>
              <td class="text-left">
                <div class="app-report-tips">
                  温馨提示：以下内容请自行编辑修改
                </div>
                <div>自上线之日起</div>
              </td>
            </tr>
            <tr>
              <td>有效期止</td>
              <td class="text-left">
                <div class="app-report-tips">
                  温馨提示：以下内容请自行编辑修改
                </div>
                <div>长期</div>
              </td>
            </tr>
            <tr>
              <td>任务紧急程度</td>
              <td class="text-left">
                <div class="app-report-tips">
                  温馨提示：以下内容请自行编辑修改
                </div>
                <div>紧急</div>
              </td>
            </tr>
            <tr>
              <td>消息标题</td>
              <td class="text-left">
                <div class="app-report-tips">
                  温馨提示：以下内容请自行编辑修改
                </div>
                <div>关于{{ docTitle }}提示提醒</div>
              </td>
            </tr>
            <tr>
              <td>消息类型</td>
              <td class="text-left">
                <div class="app-report-tips">
                  温馨提示：以下内容请自行编辑修改
                </div>
                <div>服务提醒</div>
              </td>
            </tr>
            <tr>
              <td>消息优先级</td>
              <td class="text-left">
                <div class="app-report-tips">
                  温馨提示：以下内容请自行编辑修改
                </div>
                <div>高</div>
              </td>
            </tr>
            <tr>
              <td>消息内容</td>
              <td class="text-left">
                <div class="app-report-tips">
                  温馨提示：以下内容请自行编辑修改
                </div>
                <div>
                  <p>
                    尊敬的纳税人，您于x年x月对自然人报废产品出售者“反向开票”，应当按规定向出售者代办增值税及附加税费、个人所得税的申报事项，并于x月申报期内向主管税务机关报送《代办税费报告表》和《代办税费明细报告表》，并按规定缴纳代办税费。
                    同时，请及时向出售者提供“反向开票”和已缴税款等信息，并提醒其在次年3月31日前自行向经常居住地主管税务机关办理经营所得汇算清缴。
                  </p>
                  <p>
                    请注意，资源回收企业中的增值税一般纳税人销售报废产品，《国家税务总局关于资源回收企业向自然人报废产品出售者“反向开票”有关事项的公告》（税务总局公告2024年第5号）实施前已按有关规定选择适用增值税简易计税方法的，可以在2024年7月31日前改为选择适用增值税一般计税方法。
                  </p>
                  <p>
                    您也可点击下方链接查看相关内容： 附办理路径和操作指引链接。
                  </p>
                  <div>
                    (各省应结合本地情况区分不同人员身份和不同渠道自行细化推送内容)
                  </div>
                </div>
              </td>
            </tr>
            <tr>
              <td>功能菜单</td>
              <td class="text-left">
                <div class="app-report-tips">
                  温馨提示：以下内容请自行编辑修改
                </div>
                <div>--</div>
              </td>
            </tr>
            <tr>
              <td>文件上传</td>
              <td class="text-left">
                <div class="app-report-tips">
                  温馨提示：以下内容请自行编辑修改
                </div>
                <div>--</div>
              </td>
            </tr>
          </tbody>
        </table>
      </app-report-item>
    </app-report>
  </div>
</template>
<script setup>
import { toChinesNum } from "@/utils";
import { getOneTaxFileApi, tcsrInteractionApi } from "@/api/zcfx";
import { onMounted, ref, computed } from "vue";
import { getPromptTaxFileSummary } from "@/api/prompt";
import { ElMessage } from "element-plus";
import { reportTypeZcjd } from "@/utils/common";
import { saveReport } from "@/api/rhfx";
import { useAi } from "@/hooks/useAi";
const props = defineProps({
  id: {
    type: String,
    default: ""
  },
  docTitle: {
    type: String,
    required: true
  },
  hotList: {
    type: Array,
    default: () => []
  },
  labelTextes: {
    type: Array,
    default: () => []
  },
  html: {
    type: String,
    default: ""
  }
});

const emit = defineEmits(["save"]);
const dsData = ref({
  content: [],
  loading: true,
  error: false,
  errorMessage: "",
  finished: false
});
//const returnContentes = ref([]);
const reportId = ref(props.id);
const rerpotTitle = computed(() => {
  return `关于 ${props.docTitle} 的推送策略`;
});
// const desc = computed(() => {
//   return returnContentes.value.join("");
// });
const hotList = ref(props.hotList || []);

const handleSave = ({ html, isEdit, base64 }) => {
  let params = {
    id: reportId.value || "",
    status: isEdit ? "2" : "1",
    bgTitle: rerpotTitle.value,
    report: html,
    pdfbase64str: base64,
    businesstype: reportTypeZcjd
  };
  saveReport(params).then((res) => {
    reportId.value = res.data;
    ElMessage.success("保存入库成功");
    emit("save");
  });
};

onMounted(async () => {
  //如果是恢复报告
  if (props.id) {
    return;
  }
  getOneTaxFileApi(props.docTitle).then(async ({ data }) => {
    if (data) {
      const { title, content } = data;
      if (title && content) {
        const template = await getPromptTaxFileSummary(title, content);
        // returnContentes.value = [];
        // send(template, (res) => {
        //   returnContentes.value.push(res.content);
        //   if (res.header?.status === 2) {
        //     stopOutPut();
        //   }
        // });
        dsData.value = useAi(template, 0);
      }
    }
  });
  for (let t = 0; t < hotList.value.length; t++) {
    hotList.value[t].loading = true;
    const { data } = await tcsrInteractionApi(hotList.value[t].hotQuestion);
    if (data) {
      const { content } = data;
      hotList.value[t].base = content;
    }
    hotList.value[t].loading = false;
  }
});
</script>

<style lang="scss" scoped>
.hot-analysis-report {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 1;
  width: 100%;
  height: 100%;
}

.base {
  :deep(img) {
    max-width: 100%;
    display: block;
  }
}
</style>

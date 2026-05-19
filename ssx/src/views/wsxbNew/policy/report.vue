<template>
  <app-container useActBeforeComplaintMenu :use-channel="false" use-back>
    <template #left></template>
    <div class="report">
      <app-report :back-btn="false" :save-btn="false" :doc-title="rerpotTitle">
        <app-report-item>
          <template #title>一、业务描述</template>
          <app-marked :content="desc" :loading="loading" />
        </app-report-item>
        <app-report-item>
          <template #title>二、具体策略</template>
          <table>
            <colgroup>
              <col style="width: 25%" />
              <col style="width: 75%" />
            </colgroup>
            <tbody>
              <tr>
                <td>
                  任务名称<br />
                  [子场景（诉求） + 提示提醒（引导办理）]
                </td>
                <td class="text-left">
                  关于 {{ data.title }} 的办理提示/政策答疑
                </td>
              </tr>
              <tr>
                <td>任务类型 <br />（人工推送、自动推送）</td>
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
                  <div v-if="getTsdx.length">
                    <div v-for="(item, index) of getTsdx" :key="index">
                      {{ item }}
                    </div>
                    <div>
                      【条件{{ getTsdx.length + 1 }}】：纳税人状态为" 正常 "
                    </div>
                    {{ getTsdxTj }}
                  </div>
                  <div v-else>-</div>
                </td>
              </tr>
              <tr>
                <td>
                  接收人员身份<br />(法定代表人、财务负责人、办税员、税务代理人、开票人)
                </td>
                <td class="text-left">{{ identity }}</td>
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
                <td>
                  周期 <br />
                  (仅一次、每天、星期几、月、第几天)
                </td>
                <td class="text-left">
                  <div class="app-report-tips">
                    温馨提示：以下内容请自行编辑修改
                  </div>
                  <div>仅一次</div>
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
                  <div>长期有效</div>
                </td>
              </tr>
              <tr>
                <td>任务紧急程度<br />（紧急、次紧急、一般）</td>
                <td class="text-left">
                  <div class="app-report-tips">
                    温馨提示：以下内容请自行编辑修改
                  </div>
                  <div>一般</div>
                </td>
              </tr>
              <tr>
                <td>消息标题</td>
                <td class="text-left">
                  <div class="app-report-tips">
                    温馨提示：以下内容请自行编辑修改
                  </div>
                  <div>关于{{ data.title }}的办理提醒/政策答疑</div>
                </td>
              </tr>
              <tr>
                <td>
                  消息类型
                  <br />（税收政策、操作指南、通知公告、风险预警、服务提醒、引导办理）
                </td>
                <td class="text-left">
                  <div class="app-report-tips">
                    温馨提示：以下内容请自行编辑修改
                  </div>
                  <div>服务提醒</div>
                </td>
              </tr>
              <tr>
                <td>
                  消息优先级<br />
                  （高、中、低）
                </td>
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
                    <div v-for="(item, index) in xxContent" :key="index">
                      <p>问：{{ item.question }}</p>
                      <p class="break-all">答：{{ item.answer || "暂无" }}</p>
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
  </app-container>
</template>
<script setup>
import { computed, ref, onMounted } from "vue";
import { useRoute } from "vue-router";
import { aesDecrypt } from "@/utils/safety.js";
import { getPromptTaxFileSummary } from "@/api/prompt";
import { send, stopOutPut } from "@/hooks/useWebSocket";
import { useLongParams } from "@/hooks/useLongParams";

defineOptions({
  name: "WsxbPolicyReport"
});
const route = useRoute();
const query = route.query;

const labels = JSON.parse(aesDecrypt(query.labels));
const params = JSON.parse(aesDecrypt(query.params));
//const xxContent = JSON.parse(aesDecrypt(query.xxContent));
const queryContent = JSON.parse(
  aesDecrypt(useLongParams().get(query.queryUuid))
);
const { data, questions: xxContent } = queryContent;
const { title, content } = data;

const returnContentes = ref([]);
const loading = ref(true);
const desc = computed(() => {
  return returnContentes.value.join("");
});
const rerpotTitle = computed(() => {
  return `关于 ${data.title} 的推送方案`;
});

const map = {
  levy_subject_registration_type: "课征主体登记类型",
  registration_type: "登记注册类型",
  industry_small_category_name: "行业小类",
  enterprise_cut_type: "企业划型"
};

const getTsdx = computed(() => {
  const keys = [
    "levy_subject_registration_type",
    "registration_type",
    "industry_small_category_name",
    "enterprise_cut_type"
  ];
  const list = labels || [];
  let result = [];
  let index = 1;
  keys.forEach((key) => {
    const label = map[key];
    const item = list.find((i) => i.code === key);
    if (item && item.value) {
      result.push(`【条件${index}】：${label}为"${item.value}"`);
      index++;
    }
  });
  return result;
});

const getTsdxTj = computed(() => {
  const res = getTsdx.value.map((_item, index) => {
    return `【条件${index + 1}】`;
  });
  const content = `${res.join("+")} + 【条件${
    res.length + 1
  }】根据条件组合关系抽取并去重，确定推送对象。`;
  return content;
});

const identity = computed(() => {
  return (
    labels.find((item) => item.code === "demand_personnel_identity")?.value ||
    ""
  );
});

onMounted(async () => {
  loading.value = true;
  const template = await getPromptTaxFileSummary(title, content);
  console.log(template);
  returnContentes.value = [];
  send(template, (res) => {
    returnContentes.value.push(res.content);
    if (res.header?.status === 2) {
      stopOutPut();
      loading.value = false;
    }
  });
});
</script>
<style lang="scss" scoped>
.report {
  z-index: 1;
  width: 100%;
  height: 100%;
}
</style>

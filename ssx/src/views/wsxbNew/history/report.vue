<template>
  <app-container useActBeforeComplaintMenu :use-channel="false" use-back>
    <template #left></template>
    <div class="report">
      <app-report :back-btn="false" :save-btn="false" :doc-title="rerpotTitle">
        <app-report-item>
          <template #title>一、具体策略</template>
          <table>
            <colgroup>
              <col style="width: 25%" />
              <col style="width: 75%" />
            </colgroup>
            <tbody>
              <tr>
                <td>任务名称 <br />（子场景（诉求）+提示提醒（引导办理））</td>
                <td class="text-left">
                  关于 {{ params.hotQuestion }} 的办理提示/政策答疑
                </td>
              </tr>
              <tr>
                <td>任务类型<br />（人工推送、自动推送）</td>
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
                  <template v-if="labelTextes.length">
                    <div v-for="(item, index) in labelTextes" :key="index">
                      【条件{{ index + 1 }}】: {{ item.labelDescr }}为"
                      {{ item.value }}
                      "
                    </div>
                    <p>{{ statusText }}</p>
                    根据条件组合关系抽取并去重，确定推送对象。
                  </template>
                  <template v-else>
                    <span>-</span>
                  </template>
                </td>
              </tr>
              <tr>
                <td>
                  接收人员身份<br />（法定代表人、财务负责人、办税员、税务代理人、开票人）
                </td>
                <td class="text-left">{{ identity }}</td>
              </tr>
              <tr>
                <td>推送渠道</td>
                <td class="text-left"></td>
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
                <td>周期<br />（仅一次、每天、星期几、月、第几天）</td>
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
                  <div>关于{{ params.hotQuestion }}的办理提醒/政策答疑</div>
                </td>
              </tr>
              <tr>
                <td>
                  消息类型<br />（税收政策、操作指南、通知公告、风险预警、服务提醒、引导办理）
                </td>
                <td class="text-left">
                  <div class="app-report-tips">
                    温馨提示：以下内容请自行编辑修改
                  </div>
                  <div>服务提醒</div>
                </td>
              </tr>
              <tr>
                <td>消息优先级<br />（高、中、低）</td>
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
                    <div v-for="(item, index) in questions" :key="index">
                      <p>问：{{ item.question }}</p>
                      <p>答：{{ item.answer }}</p>
                    </div>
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
  </app-container>
</template>
<script setup>
import { computed } from "vue";
import { useRoute } from "vue-router";
import { aesDecrypt } from "@/utils/safety.js";
import { useLongParams } from "@/hooks/useLongParams";
defineOptions({
  name: "WsxbHistoryReport"
});

const route = useRoute();
const query = route.query;
const params = JSON.parse(aesDecrypt(query.params));
const labels = JSON.parse(aesDecrypt(query.labels)).map((item) => {
  return {
    ...item,
    value: item.value ? item.value.replace(/,/g, "、") : ""
  };
});
const questions = JSON.parse(aesDecrypt(useLongParams().get(query.queryUuid)));
const identity =
  labels.find((item) => item.code === "demand_personnel_identity")?.value || "";

const rerpotTitle = computed(() => {
  return `关于 ${params.hotQuestion} 的推送方案`;
});

const labelTextes = computed(() => {
  const base = labels.filter(
    (item) => item.code !== "demand_personnel_identity"
  );
  const status = {
    labelDescr: "纳税人状态",
    value: "正常"
  };
  return [...base, status];
});

const statusText = computed(() => {
  return labelTextes.value
    .map((_item, index) => {
      return `【条件${index + 1}】`;
    })
    .join("+");
});
</script>
<style lang="scss" scoped>
.report {
  z-index: 1;
  width: 100%;
  height: 100%;
}
</style>

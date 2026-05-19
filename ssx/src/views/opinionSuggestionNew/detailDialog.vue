<template>
  <app-dialog
    width="1200px"
    ref="dialogRef"
    :use-padding="false"
    title="意见详情"
    destroy-on-close
  >
    <div class="dialog-content" v-if="!loading">
      <div class="block">
        <div class="title">
          <span></span>
          基本信息
        </div>
        <el-row>
          <el-col :span="8">
            <app-label-value label="问题来源" :value="data.questionSource" />
          </el-col>
          <el-col :span="8">
            <app-label-value label="日期" :value="data.dtdayStr" />
          </el-col>
          <el-col :span="8">
            <app-label-value label="归属地" :value="data.belongingPlace" />
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="8">
            <app-label-value
              label="行业"
              :value="data.industryLargeCategoryName"
            />
          </el-col>
          <el-col :span="8">
            <app-label-value label="留言人" :value="data.messagePersonName" />
          </el-col>
          <el-col :span="8">
            <app-label-value label="联系方式" :value="data.phoneNumber" />
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="8">
            <app-label-value label="部门条线" :value="data.departmentLines" />
          </el-col>
          <el-col :span="8">
            <app-label-value
              label="业务事项"
              :value="data.businessItemSecond"
            />
          </el-col>
          <el-col :span="8">
            <app-label-value
              label="统一社会信用代码"
              width="160px"
              :value="data.socialCreditCode"
            />
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="8">
            <app-label-value label="纳税人名称" :value="data.taxpayerName" />
          </el-col>
          <el-col :span="8">
            <app-label-value
              label="意见分类"
              :value="data.suggestedClassification"
            />
          </el-col>
          <el-col :span="8">
            <app-label-value
              label="是否办结"
              :value="data.solutionEvaluation"
            />
          </el-col>
        </el-row>
      </div>
      <div class="block">
        <div class="title">
          <span></span>
          意见详情
        </div>
        <el-row>
          <el-col :span="24">
            <app-label-value label="概述" :value="data.outline" />
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <app-label-value label="事件详情" :value="data.eventDetails" />
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <app-label-value label="原因" :value="data.causeAnalysis" />
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <app-label-value
              label="聚类归属"
              :value="data.questionAttribution"
            />
          </el-col>
        </el-row>
      </div>
      <div class="block">
        <div class="title">
          <span></span>
          办理信息
        </div>
        <el-row>
          <el-col :span="24">
            <app-label-value label="承办单位" :value="data.undertakenUnit" />
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <app-label-value label="处理情况" :value="data.handlingSituation" />
          </el-col>
        </el-row>
      </div>
      <div class="block">
        <div class="title">
          <span></span>
          其他信息
        </div>
        <el-row>
          <el-col :span="24">
            <app-label-value label="关联政策举措">
              <template #value>
                <div
                  class="flex flex-col word-break-break-all"
                  v-if="data.measureList && data.measureList.length"
                >
                  <div v-for="(item, index) in data.measureList" :key="item.id">
                    <span v-if="data.measureList.length > 1"
                      >{{ index + 1 }}.</span
                    >{{ item }}
                  </div>
                </div>
              </template>
            </app-label-value>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <app-label-value label="关联政策文件">
              <template #value>
                <div
                  class="flex flex-col word-break-break-all"
                  v-if="data.fileNameList && data.fileNameList.length"
                >
                  <div
                    v-for="(item, index) in data.fileNameList"
                    :key="item.id"
                  >
                    <span v-if="data.fileNameList.length > 1"
                      >{{ index + 1 }}.</span
                    >{{ item }}
                  </div>
                </div>
              </template>
            </app-label-value>
          </el-col>
        </el-row>
        <div>
          <app-chat
            v-if="data.dialogList.length"
            :chat-list="data.dialogList"
          ></app-chat>
          <div v-else class="h-[300px]">
            <app-empty flex />
          </div>
        </div>
      </div>
    </div>
    <div v-else class="h-[600px]">
      <app-loading height="100%" />
    </div>
  </app-dialog>
</template>

<script setup>
import { ref, watch, toRefs } from "vue";
import { getDetail } from "@/api/yjjy";

const props = defineProps({
  id: {
    type: String,
    default: ""
  }
});

const { id } = toRefs(props);

const loading = ref(false);
const data = ref({
  id: "",
  belongingPlace: "",
  questionSource: "",
  dtdayStr: "",
  demandPersonnelIdentity: null,
  messagePersonName: "",
  phoneNumber: "",
  province: "",
  city: "",
  county: "",
  questionAttribution: "",
  eventDetails: "",
  solutionEvaluation: null,
  handlingSituation: null,
  undertakenUnit: null,
  socialCreditCode: "",
  taxpayerName: "",
  administrativeDivisions: null,
  competentTaxAuthorityName: "",
  industryLargeCategoryName: "",
  originalText: "",
  overview: null,
  causeAnalysis: null,
  departmentLines: "",
  businessItemSecond: "",
  suggestedClassification: null,
  commonTitle: "",
  suggestions: "",
  dialogList: []
});

watch(
  () => id.value,
  () => {
    loading.value = true;
    getDetail(id.value).then((res) => {
      data.value = res.data;
      loading.value = false;
    });
  }
);
</script>

<style lang="scss" scoped>
.dialog-content {
  height: 600px;
  overflow: auto;
  color: #1b2337;

  .block {
    margin-bottom: 30px;
    font-size: 16px;
    &:last-child {
      margin-bottom: 0;
    }

    .title {
      display: flex;
      align-items: center;
      height: 21px;
      font-weight: 700;

      span {
        display: inline-block;
        width: 4px;
        height: 15px;
        background: #3374eb;
        margin-right: 8px;
      }
    }

    .el-row {
      margin-top: 20px;

      .el-col {
        display: flex;
        span:last-child {
          padding: 0 10px;
        }
      }
    }

    .label {
      display: inline-block;
      width: 144px;
      flex: none;
      font-weight: 400;
      text-align: right;
    }

    .conversation {
      &-content {
        background-color: #f4f5fe;
        height: 360px;
        overflow: auto;
        padding: 20px;

        &::-webkit-scrollbar {
          display: none;
        }
      }

      &-item {
        display: flex;
        align-items: flex-start;
        margin-bottom: 16px;

        img {
          height: 36px;
          width: 36px;
        }

        & .content-text,
        & .content-texts {
          line-height: 1.5;
          padding: 10px;
          background-color: #ffffff;
          margin-left: 10px;
          border-radius: 10px;
          box-shadow: 0px 0px 6px 0px rgba(209, 222, 249, 0.35);
          word-break: break-all;

          p {
            line-height: 30px;
          }
        }

        & .content-texts {
          background-color: #3374eb;
          color: #fff;
        }

        &.reverse {
          flex-direction: row-reverse;

          & img {
            margin-left: 10px;
          }
        }
      }
    }
  }
}

.header {
  font-size: 18px;
  font-weight: bold;
  padding-bottom: 0;
}

.chat-list {
  display: flex;
  flex-direction: column;
  margin-top: 20px;
  background-color: #f4f5fe;
  padding: 20px;
  .a,
  .q {
    margin-bottom: 16px;
    img {
      flex-shrink: 0;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      overflow: hidden;
    }
    div {
      border-radius: 10px;
      padding: 10px;
      line-height: 24px;
      max-width: 80%;
    }
  }
  .a {
    display: flex;
    flex-direction: row-reverse;
    justify-content: flex-start;
    div {
      background-color: #3374eb;
      color: #fff;
      margin-right: 10px;
    }
  }
  .q {
    display: flex;
    justify-content: flex-start;
    div {
      background-color: #fff;
      margin-left: 10px;
    }
  }
}
</style>

<template>
  <app-dialog
    width="1200px"
    ref="dialogRef"
    :use-padding="false"
    title="诉求详情"
    destroy-on-close
    @close="handleClose"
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
            <app-label-value label="日期" :value="data.serviceStartTime" />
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
            <app-label-value label="联系方式" :value="data.phoneNumber" />
          </el-col>
          <el-col :span="8">
            <app-label-value label="部门条线" :value="data.departmentLines" />
          </el-col>
        </el-row>
        <el-row>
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
          <el-col :span="8">
            <app-label-value label="纳税人名称" :value="data.taxpayerName" />
          </el-col>
        </el-row>
        <el-row>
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
          其他信息
        </div>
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
import { ref, watch, toRefs, useAttrs } from "vue";
import { hotQuestionDetailApi } from "@/api/rhfx";
const props = defineProps({
  id: {
    type: String,
    default: ""
  }
});

const attrs = useAttrs();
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

const handleClose = () => {
  data.value = {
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
  };
};

watch(
  () => attrs.modelValue,
  (val) => {
    if (val) {
      loading.value = true;
      hotQuestionDetailApi(id.value).then((res) => {
        data.value = res.data;
        loading.value = false;
      });
    }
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

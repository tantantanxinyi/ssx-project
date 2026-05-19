<template>
  <app-dialog
    v-bind="$attrs"
    ref="dialogRef"
    title="投诉详情"
    :use-padding="false"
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
            <app-label-value
              label="业务来源"
              :value="data.complaintSourceChannel"
            />
          </el-col>
          <el-col :span="8">
            <app-label-value label="日期" :value="data.recordDateStr" />
          </el-col>
          <el-col :span="8">
            <app-label-value label="归属地" :value="data.fullArea" />
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="8">
            <app-label-value
              label="来电号码"
              :value="data.incomingPhoneNumber"
            />
          </el-col>
          <el-col :span="8">
            <app-label-value label="投诉人" :value="data.complainantName" />
          </el-col>
          <el-col :span="8">
            <app-label-value label="所属行业" :value="data.industry" />
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="8">
            <app-label-value
              label="被投诉人"
              :value="data.complainedPartyName"
            />
          </el-col>
          <el-col :span="12">
            <app-label-value
              label="被投诉人地址"
              :value="data.reportedPartyAddress"
            />
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="8">
            <app-label-value label="归属税务局" :value="data.department" />
          </el-col>
          <el-col :span="8">
            <app-label-value label="投诉分类" :value="data.issueType" />
          </el-col>
          <el-col :span="8">
            <app-label-value label="涉税业务" :value="data.taxBusiness" />
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="8">
            <app-label-value label="是否办结" :value="data.status" />
          </el-col>
          <el-col :span="8">
            <app-label-value
              label="是否满意"
              :value="data.satisfactionRating"
            />
          </el-col>
        </el-row>
      </div>
      <div class="block">
        <div class="title">
          <span></span>
          业务内容
        </div>
        <el-row>
          <el-col :span="24">
            <p class="reply-content" v-html="data.businessContent"></p>
          </el-col>
        </el-row>
      </div>
      <div class="block" v-if="data.responseContent">
        <div class="title">
          <span></span>
          答复内容
        </div>
        <el-row>
          <el-col :span="24">
            <p class="reply-content" v-html="data.responseContent"></p>
          </el-col>
        </el-row>
      </div>
    </div>
    <div v-else class="h-[600px]">
      <app-loading height="100%" />
    </div>
  </app-dialog>
</template>

<script setup>
import { ref, toRefs, watch } from "vue";
import { getDetail } from "@/api/tssj";

const props = defineProps({
  id: {
    type: String,
    default: ""
  }
});
const { id } = toRefs(props);
const loading = ref(false);
const data = ref({
  businessId: "",
  registrationStartTime: "",
  registrationStartTimeStr: "",
  registrationEndTime: "",
  registrationEndTimeStr: "",
  incomingPhoneNumber: "",
  businessSource: "",
  businessCategory: "",
  summaryType: "",
  status: "",
  callDuration: "",
  satisfactionRating: "",
  invalidFlag: "",
  businessContent: "",
  responseContent: "",
  issueType: "",
  fullAdministrativeAreaName: "",
  recordDate: "",
  recordDateStr: "",
  province: "",
  city: "",
  district: "",
  complaintSourceChannel: "",
  industry: "",
  complainantName: "",
  complainedPartyName: "",
  reportedPartyAddress: "",
  department: "",
  serviceComplaintSubcategory: "",
  taxBusiness: "",
  taxBusinessClassificationReason: ""
});

watch(
  () => id.value,
  (val) => {
    loading.value = true;
    getDetail(val).then((res) => {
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
    }
  }
}

.reply-content {
  line-height: 24px;
  margin-left: 30px;
}
</style>

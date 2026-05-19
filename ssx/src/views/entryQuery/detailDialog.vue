<template>
  <app-dialog v-bind="$attrs" ref="dialogRef">
    <div class="detail-item">{{ detailInfo.hotQuestion }}</div>
    <div class="detail-item">
      <div class="detail-item-scroll use-scrollbar">
        <div class="detail-item-row">
          <span>答复：</span>
          <div v-html="hotReply"></div>
        </div>
        <div class="detail-item-row">
          <span>原因：</span>
          <div v-html="hotCommonCause"></div>
        </div>
      </div>
    </div>
    <!-- <template #footer>
      <div class="dialog-footer text-center">
        <el-button type="primary" @click="handleSubmit">维护知识</el-button>
        <el-button @click="handleCancle">取消</el-button>
      </div>
    </template> -->
  </app-dialog>
</template>

<script setup>
import { toRefs, ref, computed } from "vue";
// import { maintainKnowledge } from "@/api/wtfx";
// import { ElMessageBox } from "element-plus";
const emit = defineEmits(["submit", "cancle"]);
const props = defineProps({
  detailInfo: {
    type: Object,
    default: () => {}
  },
  visible: {
    type: Boolean,
    default: false
  }
});

const { detailInfo } = toRefs(props);
const dialogRef = ref();

const hotReply = computed(() => {
  return detailInfo.value.hotReply.replace(/\n/g, "<br/>");
});

const hotCommonCause = computed(() => {
  return detailInfo.value.hotCommonCause.replace(/\n/g, "<br/>");
});

// const handleSubmit = () => {
//   ElMessageBox.alert("尚未对接，知识暂存数据库，敬请知晓！", "提示", {
//     confirmButtonText: "确认",
//     callback: () => {
//       maintainKnowledge({
//         hotId: detailInfo.value.hotId,
//         title: detailInfo.value.hotQuestion
//       }).then(() => {
//         emit("submit");
//       });
//     }
//   });
// };

// const handleCancle = () => {
//   emit("cancle");
// };
</script>

<style lang="scss" scoped>
.detail-item {
  background: rgb(244, 245, 254);
  padding: 15px 25px;
  margin-bottom: 10px;
  line-height: 30px;
  font-size: 15px;
  &-scroll {
    max-height: 400px;
    overflow: auto;
  }
  &-row {
    display: flex;
    margin-bottom: 8px;
    span {
      font-weight: bold;
      word-break: keep-all;
      flex-shrink: 0;
    }
    div {
      flex: 1;
    }
  }
}
</style>

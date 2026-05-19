<template>
  <div class="w-full">
    <div v-if="fileName" class="w-full flex items-center">
      <div class="text-ellipsis overflow-hidden whitespace-nowrap flex-1">
        {{ fileName }}
      </div>
      <div class="flex-shrink-0 ml-2">
        <!-- <el-button link type="primary" @click="handleDownload">下载</el-button> -->
        <el-button link type="primary" @click="handleRepick"
          >重新上传</el-button
        >
      </div>
    </div>
    <el-upload
      v-if="!fileName"
      class="w-full upload"
      v-bind="$attrs"
      :action="action"
      :name="name"
      :accept="accept"
      :show-file-list="false"
      :before-upload="beforeUpload"
      :on-success="handleUploadSuccess"
    >
      <div
        class="w-full h-[100px] flex flex-col items-center align-center justify-center border border-solid border-[#dcdfe6] rounded-[4px]"
      >
        <el-icon style="font-size: 30px; color: #909399"><Plus /></el-icon>
        <div class="text-[#909399]">{{ tips }}</div>
      </div>
    </el-upload>
  </div>
</template>
<script setup>
import { ref, watch } from "vue";
import { Plus } from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";
const emit = defineEmits(["update:modelValue"]);
const props = defineProps({
  modelValue: {
    type: String,
    default: ""
  },
  action: {
    type: String,
    default: "/platform/ssx/file/upload"
  },
  name: {
    type: String,
    default: "file"
  },
  accept: {
    type: String,
    default: ".doc,.docx"
  },
  maxSize: {
    type: Number,
    default: 100 * 1024 * 1024
  },
  tips: {
    type: String,
    default: "请上传word格式，大小不超过100M"
  }
});

const fileName = ref("");
const filePath = ref(props.modelValue);
const beforeUpload = (file) => {
  const fileSize = file.size;
  const mb = (props.maxSize / 1024 / 1024).toFixed(2);
  if (fileSize > props.maxSize) {
    ElMessage.error(`文件大小不能超过${mb}M，请重新选择`);
    return false;
  }
  fileName.value = file.name;
  return true;
};

const handleUploadSuccess = (res) => {
  if (res.code === 0) {
    filePath.value = res.data;
    emit("update:modelValue", res.data);
  } else {
    ElMessage.error(res.msg || "上传失败");
  }
};

const handleRepick = () => {
  fileName.value = "";
  filePath.value = "";
  emit("update:modelValue", "");
};

watch(
  () => props.modelValue,
  (newVal) => {
    filePath.value = newVal;
    if (!newVal) {
      fileName.value = "";
    }
  }
);
</script>

<style lang="scss" scoped>
.upload {
  :deep(.el-upload) {
    width: 100%;
  }
}
</style>

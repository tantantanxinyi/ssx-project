<template>
  <app-panel
    :loading="!dsData.finished"
    v-if="!dsData.finished || webPages.length"
    class="mt-4"
  >
    <div class="title mb-4">政策相关热门网页</div>
    <div class="list">
      <div
        v-for="(item, index) of webPages"
        :key="index"
        class="list-item"
        @click="handleItemClick(item.url)"
      >
        <p :title="item.title">{{ item.title }}</p>
        <p class="url-text" :title="item.url">{{ item.url }}</p>
      </div>
    </div>
  </app-panel>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useAi } from "@/hooks/useAi";
const emit = defineEmits(["requested"]);
const props = defineProps({
  templateText: {
    type: String,
    default: ""
  }
});
const dsData = ref({
  content: [],
  loading: true,
  error: false,
  errorMessage: "",
  finished: false
});

const webPages = ref([]);

const extractPolicyData = (text) => {
  const parts = text.split("###").filter((part) => part.trim());
  return parts.reduce((result, part, index) => {
    if (index % 2 === 0) {
      const title = part.replace("网页标题名称内容：", "").trim();
      result.push({ title, url: "" });
    } else {
      const urlMatch = part.match(/\[?(https?:\/\/[^\s\]\)]+)\]?/);
      if (urlMatch && result[result.length - 1]) {
        result[result.length - 1].url = urlMatch[1];
      }
    }
    return result;
  }, []);
};

const getData = () => {
  dsData.value = useAi(props.templateText, 5, async (val, header) => {
    if (header.status === 2) {
      const content = val.join("").replace(/ /g, "");
      webPages.value = extractPolicyData(content);
      emit("requested");
    }
  });
};

const handleItemClick = (url) => {
  if (url) {
    window.open(url, "_blank");
  } else {
    ElMessage.warning("链接地址为空");
  }
};

onMounted(() => {
  getData();
});
</script>

<style lang="scss" scoped>
.title {
  padding: 20px 30px 0 20px;
  font-weight: 700;
  font-size: 18px;
}
.list {
  display: flex;
  flex-wrap: wrap;
  padding: 0px 20px;
  font-weight: normal;
  &-item {
    width: 30%;
    height: 80px;
    border: 1px solid #a0cfff;
    display: flex;
    flex-direction: column;
    margin: 0 20px 20px 0;
    border-radius: 8px;
    padding: 10px;
    cursor: pointer;
    &:hover {
      border-color: #409eff;
    }
    p {
      line-height: 32px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .url-text {
      color: #808792;
      font-weight: normal;
      font-size: 15px;
    }
  }
}
</style>

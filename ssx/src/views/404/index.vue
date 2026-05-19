<template>
  <div class="not-found">
    <div class="not-found-content">
      <img src="@/assets/images/404.png" />
      <div class="not-found-text">
        <h3>报歉，您访问的页面不存在...</h3>
        <div>
          <p>可能的原因：</p>
          <p>网址输入错误、网址已失效……</p>
          <p>请检查地址是否正确或刷新页面</p>
        </div>
        <div class="btns">
          <el-button type="primary" @click="backToHome">
            返回首页({{ countDown }}秒)
          </el-button>
          <el-button @click="back"> 返回上一页</el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import { useRouter } from "vue-router";
const countDown = ref(5);
let handle;
const router = useRouter();
const backToHome = () => {
  router.replace({
    name: "Home"
  });
};

const back = () => {
  router.back();
};

onMounted(() => {
  handle = setInterval(() => {
    if (countDown.value > 1) {
      countDown.value = countDown.value - 1;
    } else {
      clearInterval(handle);
      backToHome();
    }
  }, 1000);
});

onBeforeUnmount(() => {
  clearInterval(handle);
});
</script>

<style lang="scss" scoped>
.not-found {
  height: 100%;

  &-content {
    display: flex;
    width: 700px;
    height: 200px;
    margin: -150px auto 0;
    position: relative;
    top: 50%;

    img {
      width: 271px;
      height: 175px;
      margin-top: 12px;
    }

    .not-found-text {
      flex: 1;

      h3 {
        margin-bottom: 20px;
        font-size: 30px;
      }

      p {
        line-height: 30px;
        font-size: 14px;
        color: #666;
      }

      .btns {
        margin-top: 20px;
      }
    }
  }
}
</style>

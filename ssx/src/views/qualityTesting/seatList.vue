<template>
  <app-container
    use-back
    :use-channel="false"
    use-blockage-analysisMenu
    :title="['深度挖掘', '智能质检']"
    ><template #left></template>
    <div class="seatList-container">
      <app-loading v-if="loading" />
      <div class="seatList-container-core" v-if="illegalSeatsCount">
        <div class="seatList-container-core-left">
          <app-loading v-if="leftLoading" />
          <template v-else>
            <div class="seatList-container-core-left-head" v-if="!isEmpty">
              <img src="@/assets/images/rgzj/caller.png" />
              <span>工号：{{ currentSeat.name }}</span>
            </div>
            <div class="row" v-if="!isEmpty">
              <label
                ><img src="@/assets/images/rgzj/hwzl.png" />咨询总量：</label
              >{{ currentSeat.totalCount }}
            </div>
            <div class="row" v-if="!isEmpty">
              <label
                ><img src="@/assets/images/rgzj/wgzl.png" />违规总量：</label
              >{{ currentSeat.illegalCount }}
            </div>
            <div class="row" v-if="!isEmpty">
              <label
                ><img src="@/assets/images/rgzj/wgzb.png" />违规占比：</label
              >{{ currentSeat.illegalRatio }}
            </div>
            <div class="row" v-if="!isEmpty">
              <label><img src="@/assets/images/rgzj/hb.png" />环　　比：</label
              >{{ currentSeat.ringRatio }}
            </div>
            <app-empty v-if="isEmpty" />
          </template>
        </div>
        <div class="seatList-container-core-right">
          <div class="seatList-container-core-right-top">
            <div class="left">
              <CustomDistribution
                :params="newParams"
                v-if="!isEmpty"
                :totalCount="currentSeat.totalCount"
                :illegalCount="currentSeat.illegalCount"
              />
            </div>
            <div class="right">
              <Taboo :params="newParams" v-if="!isEmpty" />
            </div>
          </div>
          <div class="seatList-container-core-right-bottom">
            <IllegalCountTrend :params="newParams" v-if="!isEmpty" />
          </div>
        </div>
      </div>
      <app-empty v-if="!illegalSeatsCount && !loading" />
      <SeatDialog
        v-model="visible"
        title="坐席人员"
        :params="params"
        :current="currentSeat.name"
        @selected="handleSelected"
      />
    </div>
  </app-container>
</template>

<script setup>
import { groupAreaTotalApi, pageIllegalSeatsApi } from "@/api/znzj";
import SeatDialog from "./seatDialog.vue";
import CustomDistribution from "./customDistribution.vue";
import IllegalCountTrend from "./illegalCountTrend.vue";
import Taboo from "./taboo.vue";
import { ref, computed, onMounted } from "vue";
import { cloneDeep } from "lodash";
import { aesDecrypt } from "@/utils/safety";
import { useRoute } from "vue-router";
defineOptions({
  name: "SeatList"
});
const route = useRoute();
const query = JSON.parse(aesDecrypt(route.query.data));
const params = ref(query.params);
const seatNumber = ref(query.seatNumber);
const seatsCount = ref(0);
const illegalSeatsCount = ref(0);
const visible = ref(false);
const currentSeat = ref({});
const newParams = ref({});
const loading = ref(false);
const leftLoading = ref(false);

const isEmpty = computed(() => {
  return !Object.keys(currentSeat.value).length;
});

const setNewParams = () => {
  newParams.value = cloneDeep({
    ...params.value,
    seatStaffNumber: [currentSeat.value.name]
  });
};

const init = () => {
  loading.value = true;
  groupAreaTotalApi(params.value).then((res) => {
    const { data } = res;
    seatsCount.value = data.seatsCount;
    illegalSeatsCount.value = data.illegalSeatsCount;
    loading.value = false;
  });
  //取列表的第一条
  let paramsList = {};
  if (seatNumber.value) {
    paramsList = Object.assign({}, params.value, {
      orderKey: "illegalCount",
      orderType: "desc",
      pageNum: 1,
      pageSize: 1,
      seatStaffNumber: [seatNumber.value]
    });
  } else {
    paramsList = Object.assign({}, params.value, {
      orderKey: "illegalCount",
      orderType: "desc",
      pageNum: 1,
      pageSize: 1
    });
  }
  leftLoading.value = true;
  pageIllegalSeatsApi(paramsList).then((res) => {
    leftLoading.value = false;
    const { data } = res;
    if (data && data.data.length) {
      currentSeat.value = data.data[0];
      setNewParams();
    } else {
      console.error("没有坐席人员");
    }
  });
};

const handleSelected = (item) => {
  currentSeat.value = item;
  setNewParams();
  visible.value = false;
};

const handleClick = () => {
  visible.value = true;
};

onMounted(() => {
  init();
});
</script>

<style lang="scss" scoped>
.seatList-container {
  height: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  &-tips {
    height: 50px;
    line-height: 50px;
    margin-bottom: 20px;
    padding: 0 20px;
    cursor: pointer;
    background-color: #fff;
    border-radius: 20px;
    font-size: 14px;
    img {
      margin-top: 15px;
      width: 20px;
      height: 20px;
      vertical-align: top;
      margin-right: 4px;
    }
    a {
      color: var(--el-color-primary);
      span {
        margin-left: 5px;
      }
    }
  }
  &-core {
    min-height: calc(100% - 70px);
    display: flex;
    &-left {
      width: 330px;
      flex-shrink: 0;
      background-color: #fff;
      margin-right: 20px;
      border-radius: 20px;
      padding: 40px 30px;
      &-head {
        height: 48px;
        line-height: 48px;
        display: flex;
        align-items: center;
        font-weight: bold;
        font-size: 18px;
        img {
          margin-right: 12px;
          width: 48px;
          height: 48px;
        }
      }
      .row {
        margin-top: 40px;
        line-height: 18px;
        height: 18px;
        display: flex;
        align-items: center;
        label {
          margin-right: 4px;
          line-height: 18px;
          img {
            margin-right: 16px;
            vertical-align: middle;
          }
        }
      }
    }
    &-right {
      flex: 1;
      border-radius: 20px;
      &-top {
        height: 450px;
        background-color: #fff;
        border-radius: 20px;
        display: flex;
        .left,
        .right {
          height: 100%;
          flex: 1;
          float: left;
          padding: 20px;
        }
        .right {
          margin-left: 20px;
        }
      }
      &-bottom {
        height: 400px;
        margin-top: 20px;
        background-color: #fff;
        border-radius: 20px;
        padding: 20px;
      }
      :deep(.app-panel) {
        height: 100%;
        .app-panel-body {
          height: calc(100% - 44px);
        }
      }
    }
  }
}
</style>

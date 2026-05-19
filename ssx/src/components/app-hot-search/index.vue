<template>
  <div class="app-hot-search" :class="cls" :style="style">
    <div class="search">
      <input
        class="input"
        v-model="value"
        :disabled="disabled"
        :placeholder="placeholder"
        @focus="handleFocus"
        @blur="handleBlur"
        @keyup.enter="handleSearch"
      />

      <div
        class="button"
        @click="handleSearch"
        :class="{ 'is-disabled': !value }"
      >
        <img src="@/assets/images/hand.png" v-if="useIcon" />
        {{ buttonText }}
      </div>
    </div>
    <div class="panel" v-show="visible" v-if="useHistory">
      <div
        v-for="(item, index) in hotList.slice(0, maxCount - 1)"
        class="item"
        :key="index"
        @click="handleClick(item)"
      >
        {{ item }}
      </div>
      <div class="close-btn">关闭历史</div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, toRefs, watch, onMounted } from "vue";
import { historys, historySave } from "@/api/rdbz";
const props = defineProps({
  buttonText: {
    type: String,
    default: "热点捕捉"
  },
  placeholder: {
    type: String,
    default: "请告诉我您想捕捉诉求的简要内容"
  },
  maxCount: {
    type: Number,
    default: 9
  },
  modelValue: {
    type: String,
    default: ""
  },
  useHistory: {
    type: Boolean,
    default: true
  },
  useIcon: {
    type: Boolean,
    default: true
  },
  useSave: {
    type: Boolean,
    default: true
  },
  size: {
    type: String,
    default: "default",
    validator(val) {
      return ["default", "large"].includes(val);
    }
  },
  disabled: {
    type: Boolean,
    default: false
  },
  width: {
    type: String,
    default: "740px"
  }
});

const emit = defineEmits(["update:modelValue", "search"]);

const { modelValue, size } = toRefs(props);
const hotList = ref([]);
const visible = ref(false);

const value = ref(modelValue.value);

const cls = computed(() => {
  let cls = [`app-hot-search-${size.value}`];
  if (props.useIcon) {
    cls.push("use-icon");
  }
  if (props.disabled) {
    cls.push("disabled");
  }
  return cls;
});
const style = computed(() => {
  return {
    width: props.width
  };
});

const handleFocus = () => {
  if (!hotList.value.length) {
    return;
  }
  visible.value = true;
};
const handleBlur = () => {
  setTimeout(() => {
    visible.value = false;
  }, 160);
};
const handleClick = (keyword) => {
  value.value = keyword;
};

const handleSearch = () => {
  if (props.disabled) {
    return;
  }
  if (props.useHistory && value.value && props.useSave) {
    historySave(1, value.value);
  }
  handleBlur();
  emit("search", value.value);
};

onMounted(() => {
  if (props.useHistory && !props.disabled) {
    historys("1").then((res) => {
      hotList.value = (res.data || []).map((item) => {
        return item.message;
      });
    });
  }
});

watch(
  () => value.value,
  (val) => {
    emit("update:modelValue", val);
  }
);

watch(
  () => modelValue.value,
  (val) => {
    value.value = val;
  }
);
</script>

<style lang="scss" scoped>
.app-hot-search {
  position: relative;
  &.use-icon {
    .button {
      padding: 0 25px;
    }
  }
  &.disabled {
    .search {
      .input {
        cursor: not-allowed !important;
        //border: 1px solid #d7d7d7;
      }
      .button {
        // background-color: #d7d7d7;
        cursor: not-allowed !important;
      }
    }
  }
  .search {
    position: relative;
    .input {
      width: 100%;
      background: #fff url("@/assets/images/search2.png");
      background-repeat: no-repeat;
      background-position: 18px center;
      background-size: 24px 24px;
      padding: 0 80px 0 60px;
      height: 50px;
      line-height: 50px;
      outline: none;
      border: 1px solid rgb(171, 192, 228);
      border-radius: 36px;
      font-size: 16px;
      &:focus {
        border-color: rgb(51, 116, 235);
      }
      &::placeholder {
        color: rgb(171, 192, 228);
        font-size: 16px;
      }
    }
    .button {
      user-select: none;
      display: flex;
      justify-content: center;
      align-items: center;
      position: absolute;
      top: 0;
      right: 0;
      height: 100%;
      background-color: rgb(51, 116, 235);
      border-radius: 25px;
      color: #fff;
      font-size: 16px;
      line-height: 50px;
      z-index: 1;
      cursor: pointer;
      transition: all 0.2s;
      padding: 0 50px;
      img {
        width: 18px;
        margin-right: 12px;
      }
      &:hover {
        opacity: 0.9;
      }
    }
  }

  .panel {
    width: 100%;
    position: absolute;
    top: 54px;
    padding: 20px 16px;
    border: 1px solid rgb(171, 192, 228);
    background: linear-gradient(to bottom, #fff, #cfdefc);
    border-radius: 10px;
    z-index: 99999;
    .item {
      line-height: 40px;
      width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      cursor: pointer;
    }
    .close-btn {
      text-align: right;
      color: #9295bf;
      cursor: pointer;
    }
  }

  &.app-hot-search-large {
    width: 1000px;
    .input {
      height: 64px;
      line-height: 64px;
      background-size: 32px 32px;
      padding: 0 80px 0 70px;
      background-position: 24px center;
      border-radius: 36px;
    }
    .button {
      border-radius: 36px;
      padding: 0 24px;
      font-size: 24px;
      img {
        width: 24px;
        margin-right: 12px;
      }
    }
    .panel {
      top: 70px;
      padding: 24px 20px;
    }
  }
}
</style>

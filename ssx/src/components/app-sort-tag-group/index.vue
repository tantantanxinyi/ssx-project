<template>
  <div class="app-sort-tag-group">
    <app-sort-tag
      ref="itemRefs"
      v-for="(tag, index) in tags"
      :key="tag.key"
      :value-key="tag.key"
      :value="value(tag.key)"
      :title="tag.title"
      @change="(val) => handleChange(val, index)"
    />
  </div>
</template>

<script setup>
import { computed, ref, toRefs } from "vue";
const itemRefs = ref();
const emit = defineEmits(["change", "update:modelValue"]);
const props = defineProps({
  tags: {
    type: Array,
    default: () => []
  },
  modelValue: {
    type: Object,
    required: true
  }
});

const { tags, modelValue } = toRefs(props);
const value = computed(() => {
  return (k) => {
    if (modelValue.value.key === k) {
      return modelValue.value.type;
    }
    return "";
  };
});

const handleChange = (value, i) => {
  let items = itemRefs.value;
  //其他的 重置状态 但是 不需要触发 change
  //保证 多个 tag  只有一个有状态
  items.forEach((item, index) => {
    if (index !== i) {
      item.reset();
    }
  });
  let keys = Object.keys(value);
  let values = Object.values(value);
  let res = {
    key: keys[0],
    type: values[0]
  };
  emit("update:modelValue", res);
  emit("change", res);
};
</script>

<style lang="scss" scoped>
.app-sort-tag-group {
  display: flex;
  .app-sort-tag {
    margin-right: 20px;
  }
}
</style>

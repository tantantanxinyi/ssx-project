<template>
  <app-dialog
    v-bind="$attrs"
    :z-index="99999999"
    :title="title"
    :use-padding="false"
    border-radius="4px"
    append-to-body
  >
    <template v-if="html">
      <div class="rank-detail-more" v-html="html"></div>
    </template>
    <template v-else>
      <slot></slot>
    </template>
  </app-dialog>
</template>

<script setup>
const props = defineProps({
  title: {
    type: String,
    default: ""
  },
  html: {
    type: String,
    default: ""
  }
});
</script>

<style lang="scss" scoped>
.rank-detail-more {
  padding: 20px;
  line-height: 32px;
  max-height: 600px;
  overflow: auto;
}
</style>

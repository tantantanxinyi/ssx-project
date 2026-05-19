<template>
  <app-dialog v-bind="$attrs" ref="dialogRef" title="应对建议">
    <div class="detail-row">{{ detailInfo }}</div>
  </app-dialog>
</template>

<script setup>
const props = defineProps({
  detailInfo: {
    type: String,
    default: ""
  }
});
</script>

<style lang="scss" scoped>
.detail-row {
  line-height: 30px;
  padding: 15px 25px;
  background-color: rgb(244, 245, 254);
  margin-bottom: 10px;
  font-size: 15px;
  height: 300px;
  overflow-y: auto;
  span {
    font-weight: bold;
  }
}
</style>

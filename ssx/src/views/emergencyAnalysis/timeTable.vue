<template>
  <div class="rounded-[8px] overflow-hidden p-[20px]">
    <el-table
      height="340px"
      border
      row-key="uuid"
      :data="data"
      :default-sort="{ prop: 'count', order: 'descending' }"
      :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
    >
      <el-table-column
        label="时间"
        prop="date"
        width="180"
        :resizable="false"
      />
      <el-table-column prop="name" :resizable="false">
        <template #header>
          <div v-if="!areaName">地域</div>
          <div v-else class="flex items-center">
            <div>{{ areaName }}</div>
            <el-dropdown
              @command="handleCommand"
              trigger="click"
              max-height="240px"
              v-if="omitCurrentProvinceList.length"
            >
              <el-icon class="ml-[4px] cursor-pointer"><Filter /></el-icon>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item
                    v-for="item in omitCurrentProvinceList"
                    :key="item.code"
                    :command="item.code"
                    >{{ item.name }}</el-dropdown-item
                  >
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </template>
      </el-table-column>
      <el-table-column
        label="诉求量"
        prop="count"
        width="120"
        sortable
        :resizable="false"
      />
    </el-table>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { Filter } from "@element-plus/icons-vue";
const props = defineProps({
  data: {
    type: Array,
    default: () => []
  },
  areaCode: {
    type: String,
    default: ""
  },
  areaName: {
    type: String,
    default: ""
  },
  provinceList: {
    type: Array,
    default: () => []
  }
});
const emit = defineEmits(["change"]);

const omitCurrentProvinceList = computed(() => {
  return props.provinceList.filter(
    (item) => item.code !== props.areaCode && item.name && item.name !== "null"
  );
});

const handleCommand = (command) => {
  const province = props.provinceList.find((item) => item.code === command);
  emit("change", province);
};
</script>

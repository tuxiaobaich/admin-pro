<template>
  <el-button @click="openDialog">添加</el-button>
  <div v-for="value in arr" :key="value.id">{{ value.label }} <span @click="removeItem(value.id)">删除</span></div>
  <SelectDialog v-if="dialogVisible" v-model:visible="dialogVisible" :arr="arr"  @change="handleSelectionChange"/>
</template>

<script setup lang="ts">
import SelectDialog from './SelectDialog.vue';
import { ref } from 'vue';

const dialogVisible = ref(false);

const arr = ref([ { "id": 1, "label": "节点 1-1", "pid": 1 },
  { "id": 12, "label": "节点 1-2", "pid": 1 },]);

function openDialog() {
  dialogVisible.value = true;
}

const removeItem = (id: number) => {
  arr.value = arr.value.filter(item => item.id !== id);
}

function handleSelectionChange(selected) {
  console.log('Selected items:', selected);
  arr.value = selected;
}
</script>
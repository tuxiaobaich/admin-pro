<template>
    <div class="container">
        <div class="left">
            <el-checkbox v-model="allSelected" :indeterminate="indeterminate">全选</el-checkbox>
            <div class="select-item" v-for="value in displayItems" :key="value.id">
                <el-checkbox v-model="value.checked"></el-checkbox>
                <span>{{ value.label }}</span>
            </div>
            
        </div>
        <div class="right">
            <div class="select-item" v-for="value in checkedItems" :key="value.id">
                <el-checkbox v-model="value.checked" ></el-checkbox>
                <span>{{ value.label }}</span>
            </div>
        </div>
    </div>

</template>
<script setup lang="ts">
import { ref, computed } from 'vue'

const displayItems = ref([
    { id: 1, label: '名称11', checked: false },
    { id: 2, label: '名称12', checked: false },
    { id: 3, label: '名称13', checked: false },
    { id: 4, label: '名称14', checked: false },
])

// 新增：半选状态计算
const indeterminate = computed(() => {
  const total = displayItems.value.length
  if (total === 0) return false
  const checkedCount = displayItems.value.reduce((s, i) => s + (i.checked ? 1 : 0), 0)
  return checkedCount > 0 && checkedCount < total
})
const checkedItems = computed(() => {
    return displayItems.value.filter(i => i.checked)
})

const allSelected = computed({
  get() {
    return displayItems.value.length > 0 && displayItems.value.every(i => i.checked)
  },
  set(val: boolean) {
    displayItems.value.forEach(i => (i.checked = val))
  }
})
</script>
<style lang="less" scoped>
.container {
    display: flex;
    .left, .right {
        width: 50%;
        border: 1px solid #ccc;
        padding: 10px;
        box-sizing: border-box;
    }
    .select-item {
        display: flex;
        align-items: center;
        margin-top: 10px;
        span {
            margin-left: 8px;
        }
    }
}
</style>
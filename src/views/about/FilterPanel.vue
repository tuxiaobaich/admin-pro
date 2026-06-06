<template>
    <div class="filter-panel-container">
      <!-- 搜索框 -->
      <div class="filter-search">
        <el-input
          v-model="searchQuery"
          placeholder="输入关键词搜索"
          clearable
          size="small"
        >
          <template #prefix>
            <el-icon><search /></el-icon>
          </template>
        </el-input>
      </div>
      
      <!-- 选项列表 -->
      <ul class="filter-options">
        <li
          v-for="option in filteredOptions"
          :key="option.value"
          :class="{'selected': selectedValue === option.value}"
          @click="handleSelect(option.value)"
        >
          {{ option.label }}
        </li>
        <li v-if="filteredOptions.length === 0" class="no-data">
          没有匹配的选项
        </li>
      </ul>
      
      <!-- 操作按钮 -->
      <div class="filter-actions">
        <el-button size="small" @click="handleReset">重置</el-button>
      </div>
    </div>
  </template>
  
  <script setup>
  import { computed } from 'vue'
  import { Search } from '@element-plus/icons-vue'
  
  const props = defineProps({
    options: {
      type: Array,
      required: true
    },
    selectedValue: {
      type: String,
      default: ''
    },
    searchQuery: {
      type: String,
      default: ''
    }
  })
  
  const emit = defineEmits(['update:search', 'select', 'reset'])
  
  // 处理搜索输入
  const searchQuery = computed({
    get: () => props.searchQuery,
    set: (val) => emit('update:search', val)
  })
  
  // 筛选后的选项
  const filteredOptions = computed(() => {
    if (!props.searchQuery) return props.options
    const query = props.searchQuery.toLowerCase()
    return props.options.filter(option =>
      option.label.toLowerCase().includes(query)
    )
  })
  
  // 选择选项
  const handleSelect = (value) => {
    emit('select', value)
  }
  
  // 重置筛选
  const handleReset = () => {
    emit('reset')
  }
  </script>
  
  <style scoped>
  .filter-panel-container {
    min-width: 200px;
  }
  
  .filter-search {
    margin-bottom: 10px;
  }
  
  .filter-options {
    max-height: 200px;
    overflow-y: auto;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  
  .filter-options li {
    padding: 8px 12px;
    cursor: pointer;
    border-radius: 4px;
    transition: all 0.3s;
  }
  
  .filter-options li:hover {
    background-color: #f5f7fa;
  }
  
  .filter-options .selected {
    background-color: var(--el-color-primary-light-9);
    color: var(--el-color-primary);
  }
  
  .filter-options .no-data {
    color: #999;
    text-align: center;
    cursor: default;
  }
  
  .filter-actions {
    display: flex;
    justify-content: flex-end;
    margin-top: 10px;
    padding-top: 10px;
    border-top: 1px solid #ebeef5;
  }
  </style>
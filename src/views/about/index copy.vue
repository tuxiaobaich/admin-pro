<template>
    <div class="table-container">
      <el-table 
        :data="filteredData" 
        style="width: 100%" 
        border
        @header-click="handleHeaderClick"
      >
        <!-- 姓名列 -->
        <el-table-column prop="name" label="姓名" width="180" />
        
        <!-- 年龄列 -->
        <el-table-column prop="age" label="年龄" width="180" />
        
        <!-- 部门筛选列 -->
        <el-table-column 
          prop="department" 
          label="部门" 
          width="220"
          column-key="department"
          class-name="department-column"
        >
          <template #header>
            <div class="filter-header">
              <span>部门</span>
              <el-icon :class="{'filter-active': filters.department}">
                <arrow-down />
              </el-icon>
            </div>
          </template>
          <template #default="{ row }">
            <span :class="{'highlight-cell': filters.department === row.department}">
              {{ row.department }}
            </span>
          </template>
          
          <!-- 部门筛选面板 -->
          <template #header-filter="{ column }">
            <div 
              v-if="activeFilterPanel === 'department'"
              class="column-filter-panel"
            >
              <filter-panel
                :options="departmentOptions"
                :selected-value="filters.department"
                :search-query="searchQueries.department"
                @update:search="val => searchQueries.department = val"
                @select="val => selectOption('department', val)"
                @reset="resetFilter('department')"
              />
            </div>
          </template>
        </el-table-column>
        
        <!-- 职位筛选列 -->
        <el-table-column 
          prop="position" 
          label="职位" 
          width="220"
          column-key="position"
          class-name="position-column"
        >
          <template #header>
            <div class="filter-header">
              <span>职位</span>
              <el-icon :class="{'filter-active': filters.position}">
                <arrow-down />
              </el-icon>
            </div>
          </template>
          <template #default="{ row }">
            <span :class="{'highlight-cell': filters.position === row.position}">
              {{ row.position }}
            </span>
          </template>
          
          <!-- 职位筛选面板 -->
          <template #header-filter="{ column }">
            <div 
              v-if="activeFilterPanel === 'position'"
              class="column-filter-panel"
            >
              <filter-panel
                :options="positionOptions"
                :selected-value="filters.position"
                :search-query="searchQueries.position"
                @update:search="val => searchQueries.position = val"
                @select="val => selectOption('position', val)"
                @reset="resetFilter('position')"
              />
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </template>
  
  <script setup>
  import { ref, computed } from 'vue'
  import { ArrowDown } from '@element-plus/icons-vue'
  import FilterPanel from './FilterPanel.vue'
  
  // 表格数据
  const tableData = ref([
    { name: '张三', age: 28, department: '研发部', position: '前端工程师' },
    { name: '李四', age: 32, department: '市场部', position: '市场经理' },
    { name: '王五', age: 25, department: '人事部', position: 'HR专员' },
    { name: '赵六', age: 30, department: '研发部', position: '后端工程师' },
    { name: '钱七', age: 27, department: '财务部', position: '会计' },
    { name: '孙八', age: 35, department: '市场部', position: '市场总监' },
  ])
  
  // 筛选选项配置
  const departmentOptions = ref([
    { label: '研发部', value: '研发部' },
    { label: '市场部', value: '市场部' },
    { label: '人事部', value: '人事部' },
    { label: '财务部', value: '财务部' },
    { label: '行政部', value: '行政部' },
  ])
  
  const positionOptions = ref([
    { label: '前端工程师', value: '前端工程师' },
    { label: '后端工程师', value: '后端工程师' },
    { label: '市场经理', value: '市场经理' },
    { label: '市场总监', value: '市场总监' },
    { label: 'HR专员', value: 'HR专员' },
    { label: '会计', value: '会计' },
  ])
  
  // 筛选状态
  const activeFilterPanel = ref('')
  const filters = ref({
    department: '',
    position: ''
  })
  const searchQueries = ref({
    department: '',
    position: ''
  })
  
  // 处理表头点击
  const handleHeaderClick = (column) => {
    if (['department', 'position'].includes(column.property)) {
      activeFilterPanel.value = activeFilterPanel.value === column.property ? '' : column.property
      searchQueries.value[column.property] = ''
    }
  }
  
  // 选择选项
  const selectOption = (column, value) => {
    filters.value[column] = filters.value[column] === value ? '' : value
    activeFilterPanel.value = ''
  }
  
  // 重置筛选
  const resetFilter = (column) => {
    filters.value[column] = ''
    activeFilterPanel.value = ''
  }
  
  // 筛选后的数据
  const filteredData = computed(() => {
    return tableData.value.filter(item => {
      // 部门筛选
      if (filters.value.department && item.department !== filters.value.department) {
        return false
      }
      // 职位筛选
      if (filters.value.position && item.position !== filters.value.position) {
        return false
      }
      return true
    })
  })
  </script>
  
  <style scoped>
  .table-container {
    position: relative;
  }
  
  .filter-header {
    display: flex;
    align-items: center;
    cursor: pointer;
  }
  
  .filter-header span {
    margin-right: 8px;
  }
  
  .filter-active {
    color: var(--el-color-primary);
  }
  
  .highlight-cell {
    color: var(--el-color-primary);
    font-weight: bold;
  }
  
  /* 列筛选面板样式 */
  .column-filter-panel {
    position: absolute;
    left: 0;
    top: 100%;
    width: 100%;
    background: #fff;
    border: 1px solid #ebeef5;
    border-radius: 0 0 4px 4px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
    z-index: 10;
    padding: 10px;
    margin-top: -1px; /* 与表头边框重叠 */
  }
  
  /* 调整表头单元格样式 */
  :deep(.el-table__header .department-column),
  :deep(.el-table__header .position-column) {
    position: relative;
    overflow: visible;
  }
  
  /* 确保筛选面板不会被表格的overflow隐藏 */
  :deep(.el-table__header-wrapper) {
    overflow: visible;
  }
  :deep(.el-table__header) {
    overflow: visible;
  }
  </style>
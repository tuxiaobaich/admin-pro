<template>
  <div class="table-container">
    <el-table :data="filteredData" style="width: 100%" border>
      <!-- 姓名列 -->
      <el-table-column prop="name" label="姓名" width="180" />
      
      <!-- 年龄列 -->
      <el-table-column prop="age" label="年龄" width="180" />
      
      <!-- 部门筛选列 -->
      <el-table-column prop="department" label="部门" width="220">
        <template #header="{ column }">
          <div class="filter-header" @click.stop="toggleFilterPanel(column.property)">
            <span>{{ column.label }}</span>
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
      </el-table-column>
      
      <!-- 职位筛选列 -->
      <el-table-column prop="position" label="职位" width="220">
        <template #header="{ column }">
          <div class="filter-header" @click.stop="toggleFilterPanel(column.property)">
            <span>{{ column.label }}</span>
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
      </el-table-column>
    </el-table>

    <!-- 部门筛选面板 -->
    <div 
      v-if="activeFilterPanel === 'department'" 
      class="custom-filter-panel"
      :style="panelPosition.department"
      v-click-outside="closeFilterPanel"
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
    
    <!-- 职位筛选面板 -->
    <div 
      v-if="activeFilterPanel === 'position'" 
      class="custom-filter-panel"
      :style="panelPosition.position"
      v-click-outside="closeFilterPanel"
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
  </div>
</template>

<script setup>
import { ref, computed, nextTick } from 'vue'
import { ArrowDown } from '@element-plus/icons-vue'
import FilterPanel from './FilterPanel.vue'

// 点击外部关闭面板指令
const vClickOutside = {
  mounted(el, binding) {
    el.clickOutsideEvent = function(event) {
      if (!(el === event.target || el.contains(event.target))) {
        binding.value()
      }
    }
    document.body.addEventListener('click', el.clickOutsideEvent)
  },
  unmounted(el) {
    document.body.removeEventListener('click', el.clickOutsideEvent)
  }
}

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

// 面板位置记录
const panelPosition = ref({
  department: {},
  position: {}
})

// 切换筛选面板
const toggleFilterPanel = async (column) => {
  if (activeFilterPanel.value === column) {
    activeFilterPanel.value = ''
    return
  }
  
  activeFilterPanel.value = column
  searchQueries.value[column] = ''
  
  // 计算面板位置
  await nextTick()
  const headerEl = document.querySelector(`.el-table__header th.${column}-column`)
  if (headerEl) {
    const rect = headerEl.getBoundingClientRect()
    panelPosition.value[column] = {
      top: `${rect.bottom + window.scrollY}px`,
      left: `${rect.left + window.scrollX}px`,
      width: `${rect.width}px`
    }
  }
}

// 关闭面板
const closeFilterPanel = () => {
  activeFilterPanel.value = ''
}

// 选择选项
const selectOption = (column, value) => {
  filters.value[column] = filters.value[column] === value ? '' : value
  closeFilterPanel()
}

// 重置筛选
const resetFilter = (column) => {
  filters.value[column] = ''
  closeFilterPanel()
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

.custom-filter-panel {
  position: absolute;
  background: #fff;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  z-index: 2000;
  padding: 10px;
}

.highlight-cell {
  color: var(--el-color-primary);
  font-weight: bold;
}
</style>
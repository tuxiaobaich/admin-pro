<template>
    <div class="custom-filter-container">
      <el-table :data="filteredData" style="width: 100%">
        <el-table-column
          v-for="column in columns"
          :key="column.prop"
          :prop="column.prop"
          :label="column.label"
          :width="column.width"
        >
          <template #header="{ column }">
            <div class="header-cell">
              <span>{{ column.label }}</span>
              <el-icon
                class="filter-icon"
                @click.stop="toggleFilterPanel(column.property, $event)"
              >
                <Filter />
                <span v-if="activeFilters[column.property]" class="filter-badge"></span>
              </el-icon>
            </div>
          </template>
        </el-table-column>
      </el-table>
  
      <!-- 自定义筛选面板 -->
      <div
        v-if="showFilterPanel"
        class="filter-panel"
        :style="{
          left: `${panelPosition.x}px`,
          top: `${panelPosition.y}px`
        }"
        v-click-outside="closeFilterPanel"
      >
        <div class="filter-header">
          <el-input
            v-model="searchText"
            placeholder="搜索"
            size="small"
            clearable
            @input="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </div>
        
        <ul class="filter-options">
          <li
            v-for="option in filteredOptions"
            :key="option.value"
            class="filter-option"
            :class="{ 'is-selected': selectedOption === option.value }"
            @click="handleSelect(option.value)"
          >
            {{ option.label }}
          </li>
          <li v-if="filteredOptions.length === 0" class="filter-empty">
            无匹配选项
          </li>
        </ul>
        
        <div class="filter-footer">
          <el-button size="small" @click="resetFilter">重置</el-button>
          <el-button type="primary" size="small" @click="applyFilter">确定</el-button>
        </div>
      </div>
    </div>
  </template>
  
  <script setup>
  import { ref, computed, reactive } from 'vue'
  import { Filter, Search } from '@element-plus/icons-vue'
  
  // 点击外部关闭面板的指令
  const vClickOutside = {
    beforeMount(el, binding) {
      el.clickOutsideEvent = function(event) {
        if (!(el === event.target || el.contains(event.target))) {
          binding.value()
        }
      }
      document.addEventListener('click', el.clickOutsideEvent)
    },
    unmounted(el) {
      document.removeEventListener('click', el.clickOutsideEvent)
    }
  }
  
  // 原始表格数据
  const originalData = [
    { name: '张三', age: 25, department: '研发部' },
    { name: '李四', age: 30, department: '市场部' },
    { name: '王五', age: 28, department: '人事部' },
    { name: '赵六', age: 35, department: '财务部' },
    { name: '钱七', age: 27, department: '研发部' }
  ]
  
  // 表格数据
  const tableData = ref([...originalData])
  const filteredData = ref([...originalData])
  
  // 列定义
  const columns = [
    { prop: 'name', label: '姓名', width: 180 },
    { prop: 'age', label: '年龄', width: 180 },
    { prop: 'department', label: '部门', width: 180 }
  ]
  
  // 筛选面板状态
  const showFilterPanel = ref(false)
  const currentFilterColumn = ref('')
  const panelPosition = ref({ x: 0, y: 0 })
  const activeFilters = reactive({})
  
  // 筛选选项数据
  const filterOptions = {
    name: [
      { value: '张三', label: '张三' },
      { value: '李四', label: '李四' },
      { value: '王五', label: '王五' },
      { value: '赵六', label: '赵六' },
      { value: '钱七', label: '钱七' }
    ],
    age: [
      { value: '25', label: '25' },
      { value: '27', label: '27' },
      { value: '28', label: '28' },
      { value: '30', label: '30' },
      { value: '35', label: '35' }
    ],
    department: [
      { value: '研发部', label: '研发部' },
      { value: '市场部', label: '市场部' },
      { value: '人事部', label: '人事部' },
      { value: '财务部', label: '财务部' }
    ]
  }
  
  // 搜索文本
  const searchText = ref('')
  // 选中的选项
  const selectedOption = ref('')
  
  // 过滤后的选项
  const filteredOptions = computed(() => {
    if (!currentFilterColumn.value) return []
    const options = filterOptions[currentFilterColumn.value] || []
    
    if (!searchText.value) return options
    
    const searchLower = searchText.value.toLowerCase()
    return options.filter(option => 
      option.label.toLowerCase().includes(searchLower) || 
      option.value.toString().toLowerCase().includes(searchLower)
  })
  
  // 打开/关闭筛选面板
  const toggleFilterPanel = (columnProp, event) => {
    if (currentFilterColumn.value === columnProp && showFilterPanel.value) {
      closeFilterPanel()
      return
    }
    
    currentFilterColumn.value = columnProp
    showFilterPanel.value = true
    selectedOption.value = activeFilters[columnProp] || ''
    searchText.value = ''
    
    // 定位面板位置
    if (event) {
      const rect = event.currentTarget.getBoundingClientRect()
      panelPosition.value = {
        x: rect.left,
        y: rect.bottom + window.scrollY
      }
    }
  }
  
  // 关闭筛选面板
  const closeFilterPanel = () => {
    showFilterPanel.value = false
  }
  
  // 处理搜索
  const handleSearch = () => {
    // 搜索逻辑已经在 computed 中处理
  }
  
  // 处理选择
  const handleSelect = (value) => {
    selectedOption.value = value
  }
  
  // 重置筛选
  const resetFilter = () => {
    selectedOption.value = ''
    searchText.value = ''
  }
  
  // 应用筛选
  const applyFilter = () => {
    if (selectedOption.value) {
      activeFilters[currentFilterColumn.value] = selectedOption.value
      filteredData.value = tableData.value.filter(
        item => item[currentFilterColumn.value] == selectedOption.value
      )
    } else {
      // 如果没有选择，则清除该列的筛选
      delete activeFilters[currentFilterColumn.value]
      filteredData.value = [...tableData.value]
    }
    closeFilterPanel()
  }
  </script>
  
  <style scoped>
  .custom-filter-container {
    position: relative;
  }
  
  .header-cell {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  
  .filter-icon {
    cursor: pointer;
    margin-left: 8px;
    position: relative;
  }
  
  .filter-icon:hover {
    color: var(--el-color-primary);
  }
  
  .filter-badge {
    position: absolute;
    top: -2px;
    right: -2px;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background-color: var(--el-color-primary);
  }
  
  .filter-panel {
    position: absolute;
    width: 240px;
    background: #fff;
    border: 1px solid #ebeef5;
    border-radius: 4px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
    padding: 10px;
    z-index: 2000;
  }
  
  .filter-header {
    margin-bottom: 10px;
  }
  
  .filter-options {
    list-style: none;
    padding: 0;
    margin: 0 0 10px 0;
    max-height: 200px;
    overflow-y: auto;
  }
  
  .filter-option {
    padding: 8px 12px;
    cursor: pointer;
    border-radius: 4px;
  }
  
  .filter-option:hover {
    background-color: #f5f7fa;
  }
  
  .filter-option.is-selected {
    background-color: #ecf5ff;
    color: var(--el-color-primary);
  }
  
  .filter-empty {
    padding: 8px 12px;
    color: #999;
    text-align: center;
  }
  
  .filter-footer {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
  }
  </style>
<template>
  <el-dialog :model-value="localVisible" width="30%" @close="handleClose" :destroy-on-close="false">
    <template #title>选择对话框</template>
    <div>
      <el-tabs v-model="activeName" class="demo-tabs">
        <el-tab-pane v-for="value in selectTabArr" :key="value.value" :label="value.label" :name="value.value">
          <div v-for="item in options" :key="item.id">
            <span>{{ item.label }}</span>
            <el-checkbox :model-value="isChecked(item.id)" @change="checked => onCheck(item, checked)"></el-checkbox>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleClose">取 消</el-button>
        <el-button type="primary" @click="handleOk">确 定</el-button>
      </span>
    </template>
  </el-dialog>
</template>
<script setup lang="ts">
import { ref, watch, defineProps, defineEmits } from 'vue'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  arr: {
    type: Array,
    default: () => []
  }
})
const selectedArr = ref([])
const activeName = ref('All')
const selectTabArr = ref([
  { label: '全部', value: 'All' },
  { label: '角色', value: '11' },
  { label: '部门', value: '1' },
  { label: '岗位', value: '2' }
])

const treeData = ref([
  { "id": 1, "label": "节点 1-1", "pid": 1 },
  { "id": 12, "label": "节点 1-2", "pid": 1 },
  { "id": 111, "label": "节点 1-1-1", "pid": 11 },
  { "id": 112, "label": "节点 1-1-2", "pid": 11 },
  { "id": 21, "label": "节点 2-1", "pid": 2 },
  { "id": 22, "label": "节点 2-2", "pid": 2 }
])
const isChecked = (id: number) => selectedArr.value.some(s => s.id === id)

const options = computed(() => {
  if(activeName.value === 'All') {
    return treeData.value
  } else {
    return treeData.value.filter(item => item.pid.toString() === activeName.value)
  }
})

// checkbox 变更：维护 selectedArr，不随 tab 切换被清空
const onCheck = (item: any, checked: boolean) => {
  if (checked) {
    if (!selectedArr.value.some(s => s.id === item.id)) selectedArr.value.push({ ...item })
  } else {
    selectedArr.value = selectedArr.value.filter(s => s.id !== item.id)
  }
}
const emits = defineEmits(['update:visible', 'change'])
const localVisible = ref(props.visible)
// 同步外部 visible -> 本地
watch(
  () => props.visible,
  v => {
    localVisible.value = !!v
  }
)
const handleOk = () => {
  // 在这里做确认逻辑（如果有），然后关闭并通知父组件
  localVisible.value = false
  emits('update:visible', false)
  console.log('option', options.value)

  // const selectedItems = options.value.filter(item => item.checked)
  let arr = selectedArr.value.map(item => ({ id: item.id, label: item.label}))
  emits('change', arr)
}

watch(() => props.arr, (newVal) => {
  selectedArr.value = JSON.parse(JSON.stringify(newVal))
}, { immediate: true });

// 本地变化需要通知外部（如果你在本地改变 localVisible）
watch(localVisible, v => {
  if (v !== props.visible) emits('update:visible', v)
})

const handleClose = () => {
  localVisible.value = false
  emits('update:visible', false)
}
</script>
<template>
  <div>
    <ul>
      <li
        v-for="(item, index) in localList"
        :key="item.id"
        style="display:flex;gap:8px;align-items:center;"
      >
        <!-- optionsFor(index) 保证当前已选项也包含在下拉里，能正确回显名称 -->
        <el-select
          v-model="localList[index].selectedId"
          placeholder="请选择"
          style="width:200px"
          @change="onSelectChange(index)"
        >
          <el-option
            v-for="option in optionsFor(index)"
            :key="option.id"
            :label="option.name"
            :value="option.id"
          />
        </el-select>

        <el-input v-model="localList[index].name" style="width:160px" @input="onInputChange(index)" />

        <el-button type="text" @click="deleteItem(index)">删除</el-button>
      </li>
    </ul>

    <el-dropdown placement="top-start">
      <el-button> 添加属性 </el-button>
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item v-for="value in rest" :key="value.id" @click="addItem(value)">
            {{ value.name }}
          </el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
  </div>
</template>

<script lang="ts" setup>
import { ref, watch, computed } from 'vue'

const props = defineProps<{
  commconfig: {
    mappingList: Array<any>,
    mappingBackup: Array<any>
  }
}>()

const emits = defineEmits(['update:mapping-list'])

// 本地可写副本：使用 selectedId 而不是对象引用
const localList = ref<Array<any>>(
  (props.commconfig.mappingList || []).map(i => ({
    id: i.id,
    name: i.name ?? '',
    selectedId: i.id ?? null,
    ...i,
  })),
)

watch(
  () => props.commconfig.mappingList,
  (v) => {
    localList.value = Array.isArray(v)
      ? v.map(i => ({ id: i.id, name: i.name ?? '', selectedId: i.id ?? null, ...i }))
      : []
  },
  { deep: true, immediate: true }
)

// rest 只用于“添加属性”的候选（不包含已被其他行占用的项）
const rest = computed(() => {
  const usedIds = new Set(localList.value.map(i => i.selectedId).filter(Boolean))
  return (props.commconfig.mappingBackup || []).filter(b => !usedIds.has(b.id))
})

// 返回某一行的下拉选项：包含所有未被其他行占用的项，且一定包含该行当前已选项（用于回显）
const optionsFor = (index: number) => {
  const usedIds = new Set(localList.value.map((i, idx) => (idx === index ? null : i.selectedId)).filter(Boolean))
  return (props.commconfig.mappingBackup || []).filter(b => !usedIds.has(b.id) || b.id === localList.value[index]?.selectedId)
}

// 选中变化：根据 id 填充 name / 其它字段，然后通知父组件
const onSelectChange = (index: number) => {
  const selId = localList.value[index].selectedId
  const opt = (props.commconfig.mappingBackup || []).find(o => o.id === selId)
  if (opt) {
    localList.value[index].name = opt.name
  } else {
    // 选项可能被清空
    localList.value[index].name = ''
  }
  emitUpdate()
}

const onInputChange = (index: number) => {
  emitUpdate()
}

const addItem = (item: any) => {
  localList.value.push({ id: item.id, name: item.name, selectedId: item.id, ...item })
  emitUpdate()
}

const deleteItem = (index: number) => {
  localList.value.splice(index, 1)
  emitUpdate()
}

// 通知父组件：把本地 list 发回（只返回必要字段）
const emitUpdate = () => {
  const out = localList.value.map(i => ({ id: i.selectedId ?? i.id, name: i.name }))
  emits('update:mapping-list', out)
}
</script>

<style lang="scss" scoped></style>
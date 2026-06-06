<template>
  <div class="time-unit-selector">
    <span v-if="showLabel" class="range-label">{{ label }}</span>
    <div class="time-unit-row" v-if="showYear">
      <span class="label">年</span>
      <el-select v-model="yearType" placeholder="请选择" style="width: 100px">
        <el-option label="相对" value="relative" />
        <el-option label="绝对" value="absolute" />
      </el-select>
      <el-input v-model="yearValue" placeholder="请输入" style="width: 120px" />
    </div>
    <div class="time-unit-row" v-if="showMonth">
      <span class="label">月</span>
      <el-select v-model="monthType" placeholder="请选择" style="width: 100px">
        <el-option label="相对" value="relative" />
        <el-option label="绝对" value="absolute" />
      </el-select>
      <el-input v-model="monthValue" placeholder="请输入" style="width: 120px" />
    </div>
    <div class="time-unit-row" v-if="showDay">
      <span class="label">日</span>
      <el-select v-model="dayType" placeholder="请选择" style="width: 100px">
        <el-option label="相对" value="relative" />
        <el-option label="绝对" value="absolute" />
      </el-select>
      <el-input v-model="dayValue" placeholder="请输入" style="width: 120px"
        :class="{ 'is-error': showError && !dayValue }" />
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, watch, computed } from 'vue'

interface Props {
  modelValue: {
    yearType: string
    yearValue: string
    monthType: string
    monthValue: string
    dayType: string
    dayValue: string
  }
  showLabel?: boolean
  label?: string
  showError?: boolean
  level?: string
}

const props = withDefaults(defineProps<Props>(), {
  showLabel: false,
  label: '',
  showError: false,
  level: 'day'
})

const emit = defineEmits(['update:modelValue'])

const yearType = ref(props.modelValue.yearType)
const yearValue = ref(props.modelValue.yearValue)
const monthType = ref(props.modelValue.monthType)
const monthValue = ref(props.modelValue.monthValue)
const dayType = ref(props.modelValue.dayType)
const dayValue = ref(props.modelValue.dayValue)

// 根据level计算显示哪些时间单位
const showYear = computed(() => true) // 年始终显示
const showMonth = computed(() => ['month', 'day'].includes(props.level))
const showDay = computed(() => props.level === 'day')

// 监听所有值的变化并触发更新
const emitUpdate = () => {
  emit('update:modelValue', {
    yearType: yearType.value,
    yearValue: yearValue.value,
    monthType: monthType.value,
    monthValue: monthValue.value,
    dayType: dayType.value,
    dayValue: dayValue.value
  })
}

watch([yearType, yearValue, monthType, monthValue, dayType, dayValue], () => {
  emitUpdate()
})

// 监听外部值的变化
watch(() => props.modelValue, (newVal) => {
  yearType.value = newVal.yearType
  yearValue.value = newVal.yearValue
  monthType.value = newVal.monthType
  monthValue.value = newVal.monthValue
  dayType.value = newVal.dayType
  dayValue.value = newVal.dayValue
}, { deep: true })

// 监听level变化，重置不需要的值
watch(() => props.level, (newLevel) => {
  if (newLevel === 'year') {
    monthValue.value = ''
    dayValue.value = ''
  } else if (newLevel === 'month') {
    dayValue.value = ''
  }
})
</script>

<style scoped>
.time-unit-selector {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.time-unit-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.label {
  width: 30px;
  text-align: right;
}

.range-label {
  font-weight: bold;
  margin-bottom: 5px;
}

.is-error {
  border-color: var(--el-color-danger);
}
</style> 
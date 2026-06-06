<template>
    <div class="time-select">
        <el-form ref="formRef" :model="form" label-width="auto">
            <el-form-item label="时间类型">
                <el-radio-group v-model="timeType">
                    <el-radio value="point">时间点</el-radio>
                    <el-radio value="range">时间段</el-radio>
                </el-radio-group>
            </el-form-item>

            <el-form-item label="精确度">
                <el-select v-model="timeLevel" placeholder="请选择精确度">
                    <el-option label="年" value="year" />
                    <el-option label="月" value="month" />
                    <el-option label="日" value="day" />
                </el-select>
            </el-form-item>

            <el-form-item label="开始期间">
                <div class="time-range-wrapper">
                    <TimeUnitSelector
                        v-model="startTime"
                        :show-label="timeType === 'range'"
                        label="上限"
                        :show-error="showError"
                        :level="timeLevel"
                    />
                    <TimeUnitSelector
                        v-if="timeType === 'range'"
                        v-model="endTime"
                        :show-label="true"
                        label="下限"
                        :show-error="showError"
                        :level="timeLevel"
                    />
                </div>
            </el-form-item>

            <el-form-item label="本段期间">
                <div class="time-range-wrapper">
                    <TimeUnitSelector
                        v-model="currentStartTime"
                        :show-label="timeType === 'range'"
                        label="上限"
                        :show-error="showError"
                        :level="timeLevel"
                    />
                    <TimeUnitSelector
                        v-if="timeType === 'range'"
                        v-model="currentEndTime"
                        :show-label="true"
                        label="下限"
                        :show-error="showError"
                        :level="timeLevel"
                    />
                </div>
            </el-form-item>

            <el-form-item>
                <el-button type="primary" @click="handleSubmit">确定</el-button>
                <el-button @click="handleReset">重置</el-button>
            </el-form-item>
        </el-form>
    </div>
</template>

<script lang="ts" setup>
import { ref, reactive, watch } from 'vue'
import type { FormInstance } from 'element-plus'
import TimeUnitSelector from '@/components/TimeUnitSelector.vue'

interface TimeUnit {
  yearType: string
  yearValue: string
  monthType: string
  monthValue: string
  dayType: string
  dayValue: string
}

interface TimeExpression {
  level: string
  expression: string
}

interface TimeRange {
  start: TimeExpression
  end: TimeExpression
}

interface TimeInterval {
  type: 'point' | 'range'
  precision: TimeExpression | TimeRange
  current: TimeExpression | TimeRange
}

const formRef = ref<FormInstance>()
const showError = ref(false)
const timeType = ref('point')
const timeLevel = ref('day')

const defaultTimeUnit: TimeUnit = {
  yearType: 'absolute',
  yearValue: '',
  monthType: 'absolute',
  monthValue: '',
  dayType: 'absolute',
  dayValue: ''
}

const startTime = ref<TimeUnit>({ ...defaultTimeUnit })
const endTime = ref<TimeUnit>({ ...defaultTimeUnit })
const currentStartTime = ref<TimeUnit>({ ...defaultTimeUnit })
const currentEndTime = ref<TimeUnit>({ ...defaultTimeUnit })

const form = reactive<TimeInterval>({
  type: 'point',
  precision: {
    level: 'day',
    expression: '/time/relative_0_year/relative_0_month/relative_0_day'
  },
  current: {
    level: 'day',
    expression: '/time/relative_0_year/relative_0_month/relative_0_day'
  }
})

// 监听表单数据变化，更新表达式
const updateExpression = (timeUnit: TimeUnit, isCurrent: boolean = false, isEnd: boolean = false) => {
  const yearPart = timeUnit.yearType === 'relative' ? `relative_${timeUnit.yearValue}_year` : `absolute_${timeUnit.yearValue}_year`
  const monthPart = timeUnit.monthType === 'relative' ? `relative_${timeUnit.monthValue}_month` : `absolute_${timeUnit.monthValue}_month`
  const dayPart = timeUnit.dayType === 'relative' ? `relative_${timeUnit.dayValue}_day` : `absolute_${timeUnit.dayValue}_day`
  
  const expression = `/time/${yearPart}/${monthPart}/${dayPart}`
  
  if (isCurrent) {
    if (form.type === 'range') {
      if (isEnd) {
        (form.current as TimeRange).end.expression = expression
      } else {
        (form.current as TimeRange).start.expression = expression
      }
    } else {
      (form.current as TimeExpression).expression = expression
    }
  } else {
    if (form.type === 'range') {
      if (isEnd) {
        (form.precision as TimeRange).end.expression = expression
      } else {
        (form.precision as TimeRange).start.expression = expression
      }
    } else {
      (form.precision as TimeExpression).expression = expression
    }
  }
}

// 监听时间类型变化
watch(() => form.type, (newType) => {
  timeType.value = newType
  // 当类型改变时，更新数据结构
  if (newType === 'range') {
    form.precision = {
      start: {
        level: (form.precision as TimeExpression).level,
        expression: (form.precision as TimeExpression).expression
      },
      end: {
        level: (form.precision as TimeExpression).level,
        expression: (form.precision as TimeExpression).expression
      }
    }
    form.current = {
      start: {
        level: (form.current as TimeExpression).level,
        expression: (form.current as TimeExpression).expression
      },
      end: {
        level: (form.current as TimeExpression).level,
        expression: (form.current as TimeExpression).expression
      }
    }
  } else {
    form.precision = {
      level: (form.precision as TimeRange).start.level,
      expression: (form.precision as TimeRange).start.expression
    }
    form.current = {
      level: (form.current as TimeRange).start.level,
      expression: (form.current as TimeRange).start.expression
    }
  }
})

// 监听时间单位变化
watch([startTime, endTime], ([newStartTime, newEndTime]) => {
  updateExpression(newStartTime)
  if (form.type === 'range') {
    updateExpression(newEndTime, false, true)
  }
}, { deep: true })

watch([currentStartTime, currentEndTime], ([newStartTime, newEndTime]) => {
  updateExpression(newStartTime, true)
  if (form.type === 'range') {
    updateExpression(newEndTime, true, true)
  }
}, { deep: true })

// 监听精确度变化
watch(() => {
  if (form.type === 'range') {
    return (form.precision as TimeRange).start.level
  }
  return (form.precision as TimeExpression).level
}, (newLevel) => {
  timeLevel.value = newLevel
  // 同步更新所有相关level
  if (form.type === 'range') {
    (form.precision as TimeRange).end.level = newLevel
    (form.current as TimeRange).start.level = newLevel
    (form.current as TimeRange).end.level = newLevel
  } else {
    (form.current as TimeExpression).level = newLevel
  }
})

const handleSubmit = () => {
  if (!formRef.value) return
  
  formRef.value.validate((valid) => {
    if (valid) {
      showError.value = false
      console.log('表单数据：', form)
    } else {
      showError.value = true
    }
  })
}

const handleReset = () => {
  if (!formRef.value) return
  
  formRef.value.resetFields()
  showError.value = false
  
  // 重置表单数据
  form.type = 'point'
  form.precision = {
    level: 'day',
    expression: '/time/relative_0_year/relative_0_month/relative_0_day'
  }
  form.current = {
    level: 'day',
    expression: '/time/relative_0_year/relative_0_month/relative_0_day'
  }
  
  // 重置时间单位
  startTime.value = { ...defaultTimeUnit }
  endTime.value = { ...defaultTimeUnit }
  currentStartTime.value = { ...defaultTimeUnit }
  currentEndTime.value = { ...defaultTimeUnit }
}
</script>

<style scoped>
.time-select {
  padding: 20px;
}

.time-range-wrapper {
  display: flex;
  flex-direction: row;
  gap: 20px;
}
</style>
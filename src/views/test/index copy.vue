<template>
    <div>
        <el-form>
            <el-form-item label="示例输入">
                <el-input></el-input>
            </el-form-item>
        </el-form>
        <ActionSelect ref="actionRef" @update="updateAttr" @updateBackup="updateBackup"/>
        <Mapping :commconfig="commconfig" />
        <el-button @click="save">提交</el-button>
    </div>
</template>

<script lang="ts" setup>
import ActionSelect from './ActionSelect.vue'
import Mapping from './Mapping.vue'

const actionRef = ref()
const commconfig = reactive({
    mappingList: [],
    mappingBackup: []
})

const updateBackup = (val: any) => {
    console.log('Backup Value:', val)
    commconfig.mappingBackup = val
}
const updateAttr = (val: any) => {
    console.log('Selected Value:', val)
    commconfig.mappingList = val
}

const save = () => {
   let params = actionRef.value.getAttrList()
   console.log('params', params)
}
</script>

<style></style>
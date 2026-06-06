<template>
    <el-select v-model="obj" value-key="value"  placeholder="Select" style="width: 240px" @change="changeSelect">
        <el-option v-for="item in options" :key="item.value" :label="item.label" :value="item" />
    </el-select>
</template>

<script lang="ts" setup>
import { ref } from 'vue'

const obj = ref('')
const emit = defineEmits(['update'])
const options = [
    {
        value: 'Option1',
        label: 'Option1',
        attr: [{
            id: 1,
            name: 'attr1'
        }, {
            id: 2,
            name: 'attr2'
        }, {
            id: 3,
            name: 'attr3'
        }, {
            id: 4,
            name: 'attr4'
        }]
    },
    {
        value: 'Option2',
        label: 'Option2',
        attr: [{
            id: 1,
            name: 'attr1'
        }, {
            id: 2,
            name: 'attr2'
        }, {
            id: 3,
            name: 'attr3'
        }, {
            id: 4,
            name: 'attr4'
        }]
    },
    {
        value: 'Option3',
        label: 'Option3',
        attr: [{
            id: 1,
            name: 'attr1'
        }, {
            id: 2,
            name: 'attr2'
        }, {
            id: 3,
            name: 'attr3'
        }, {
            id: 4,
            name: 'attr4'
        }]
    },
    {
        value: 'Option4',
        label: 'Option4',
        attr: []
    },
    {
        value: 'Option5',
        label: 'Option5',
        attr: []
    },
]

const commconfig = reactive({
    mappingList: [],
    mappingBackup: []
})

const changeSelect = (val: any) => {
    console.log('Selected:', val)
    commconfig.mappingList = val.attr
    commconfig.mappingBackup = JSON.parse(JSON.stringify(val.attr))
    console.log('Mapping List:', commconfig.mappingList)
    emit('update', commconfig.mappingList)
    emit('updateBackup', commconfig.mappingBackup)
}

const getAttrList = () => {
    return commconfig.mappingList
}   

defineExpose({
    getAttrList
})
</script>

<style lang="scss" scoped></style>
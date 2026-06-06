<template>
    <div>
        <el-tree ref="treeRef" :data="authList" :check-strictly="true" show-checkbox node-key="roleId"
            :default-checked-keys="checkedNode" :props="{ label: 'name', children: 'roleList' }" />
            <el-button type="primary" @click="onChangeAuth">修改权限</el-button>
    </div>
</template>
<script setup lang="ts">
import { getAuthList } from '@/api/auth';

const route = useRoute()
interface IAuth {
    name: string, // 权限名称
    roleId: number, //角色id
    roleList: IAuth[] //角色列表 子权限
}
const treeRef = ref<any>(null);
let authList = ref<IAuth[]>([])
const checkedNode = ref<number[]>([]);
const { query } = route;
if (query.auth) {
    checkedNode.value = query.auth;
}
onMounted(() => {
    getAuthList().then((res) => {
        authList.value = res.data
    })
})

const onChangeAuth = () => {
    console.log(treeRef.value);
    const selectedTreeNode = treeRef.value.getCheckedNodes();
    console.log(selectedTreeNode);
    console.log(treeRef.value.getCheckedKeys());
};
</script>
<style lang="less" scoped></style>
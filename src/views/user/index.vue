<template>
    <div>
        <el-form :inline="true" class="search-form" :model="searchData">
            <el-form-item label="用户名称">
                <el-input v-model="searchData.nickName" placeholder="请输入用户名称"></el-input>
            </el-form-item>
            <el-form-item label="用户角色" >
                <el-select v-model="searchData.role" class="m-2" size="large" style="width: 130px">
                    <el-option :key="0" label="全部" :value="0" />
                    <el-option v-for="item in roleWithAuthList" :key="item.roleId" :label="item.roleName"
                        :value="item.roleId" />
                </el-select>
            </el-form-item>

            <el-form-item>
                <el-button type="primary" @click="handleSearchUser">查询</el-button>
            </el-form-item>
        </el-form>
        <el-table :data="userList" border style="width: 100%">
            <el-table-column prop="id" label="编号" width="180" />
            <el-table-column prop="nickName" label="姓名" width="180" />
            <el-table-column prop="role" label="角色">
                <template #default="scope">
                    <el-button v-for="role in scope.row.role" :key="role.roleId" size="small" type="primary"
                        style="margin-right: 5px;">
                        {{ role.roleName }}
                    </el-button>
                </template>
            </el-table-column>
            <el-table-column prop="email" label="邮箱" width="180">
                <template #default="scope">
                    <el-button type="primary" size="small" @click="handleEditUser(scope.row)">编辑</el-button>
                </template>
            </el-table-column>
        </el-table>
        <!-- 编辑用户的弹窗 -->
        <el-dialog v-model="editShow" title="编辑用户信息">
            <el-form :model="editUser">
                <el-form-item label="用户昵称" label-width="120px">
                    <el-input v-model="editUser.nickName" class="w192" autocomplete="off" />
                </el-form-item>
                <el-form-item label="用户角色" label-width="120px">
                    <el-select v-model="editUser.role" multiple class="m-2" size="large" placeholder="请选择角色">
                        <el-option v-for="item in roleWithAuthList" :key="item.roleId" :label="item.roleName"
                            :value="item.roleId"></el-option>
                    </el-select>
                </el-form-item>
            </el-form>
            <template #footer>
                <el-button @click="editShow = false">取 消</el-button>
                <el-button type="primary" @click="ensureEditUser">确 定</el-button>
            </template>
        </el-dialog>
    </div>
</template>
<script setup lang="ts">
import { getUserList } from '@/api/user'
import { getRoleList } from '@/api/role';

// 角色接口
interface IRole {
    role: number,
    roleName: string
}
// 用户接口
interface IUser {
    id: number,
    nickName: string,
    email: string,
    role: IRole[]
}

interface IUserEdit {
    id: number,
    nickName: string,
    role: number[],
    userName: string
}

// 用户查询接口
interface IQueryUser {
    nickName: string; // 用户别名
    role: number; // 角色编号
}
// 有权限的角色接口
interface IRoleWithAuth {
    roleId: number,
    roleName: string,
    authority: []
}
const searchData = reactive<IQueryUser>({
    nickName: '',
    role: 0
});

let userList = ref<IUser[]>([])
// 角色权限列表
let roleWithAuthList = ref<IRoleWithAuth[]>([]);
let editShow = ref(false)
let editUser = reactive<IUserEdit>({
    id: 0,
    nickName: '',
    email: '',
    role: []
})

onMounted(() => {
    fetchUserList()
    fetchRoleList(); // 获取全部角色数据
})

const handleEditUser = (row: IUser) => {
    editShow.value = true
    Object.assign(editUser, {
        ...row,
        role: row.role.map((value) => value.role)
    })
}

// 查询用户
const handleSearchUser = () => {
    let res: IUser[] = [];
    if (searchData.nickName || searchData.role) {
        if (searchData.nickName) {
            res = userList.value.filter((item) => {
                return item.nickName.indexOf(searchData.nickName) !== -1;
            });
        }
        if (searchData.role) {
            res = searchData.nickName ? res : userList.value;
            res = res.filter((item) => {
                return item.role.find((value) => {
                    return value.role === searchData.role;
                });
            });
        }
    } else {
        res = userList.value;
    }
    userList.value = res;
};

const ensureEditUser = () => {
    // 发送请求，修改用户信息
    editShow.value = false;
    // 关闭弹窗
    //取出来修改的对象
    let obj: IUser = userList.value.find((item) => item.id == editUser.id)
    obj.nickName = editUser.nickName
    obj.role = []; //清除角色
    roleWithAuthList.value.forEach((element) => {
        if (editUser.role.find((value) => value === element.roleId)) {
            obj.role.push({
                role: element.roleId, // 角色id
                roleName: element.roleName // 角色名称
            });
        }
    });
}

// watch 监听
watch([() => searchData.nickName, () => searchData.role], () => {
    if (searchData.nickName === '' || searchData.role === 0) {
        fetchUserList();
    }
});

const fetchUserList = async () => {
    getUserList().then((res) => {
        userList.value = res.data
    })
}

const fetchRoleList = () => {
    getRoleList().then((res) => {
        roleWithAuthList.value = res.data;
    });
};

</script>
<style lang="less" scoped></style>
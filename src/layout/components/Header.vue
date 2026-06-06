<template>
    <div class="header"> 
        <div class="flex-center">logo区域</div>
        <div class="flex-grow"></div>
        <div class="flex-center m05 color-dark-black"><i-ep-user></i-ep-user>{{ username }}</div>
        <div class="flex-center m05 color-dark-black setting" @click="handerSetting">
            <i-ep-setting></i-ep-setting>
        </div>
    </div>
    <el-drawer v-model="showSetting" :show-close="false" size="300" :with-header="false">
        <div class="setting-header">
            <h2>项目配置</h2>
            <i-ep-close></i-ep-close>
        </div>
        <div class="out">
            <el-button type="primary" @click="logout">退出</el-button>
        </div>
    </el-drawer>
</template>
<script lang="ts" setup>
    import { ref } from 'vue'
    import { useRouter } from 'vue-router'
    import { useUserStoreHook } from '@/store/user';
    const router = useRouter()
    const userStore = useUserStoreHook()
    const username = userStore.username
    let showSetting = ref(false)
    const handerSetting = () => {
        showSetting.value = true
    }
    const logout = () => {
        sessionStorage.removeItem('token')
        router.push('/login')
    }

</script>
<style lang="less" scoped>
.header {
    display: flex;
    padding: 0 5px;
    width: 100%;
    height: 60px;
    box-shadow: 0 0 20px rgb(195 223 252 / 40%);
}
.setting{ 
    cursor: pointer;
}
.setting-header{
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: 50px;
    color: var(--ch-color-dark-black)
}
.out {
    display: flex;
    justify-content: center;
    alingn-items: center;
}

</style>
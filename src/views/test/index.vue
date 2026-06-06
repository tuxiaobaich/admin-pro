<template>
    <div class="monaco-demo">
        <el-card shadow="never">
            <template #header>
                <div class="toolbar">
                    <span class="title">Monaco（Python / Java）</span>
                    <el-select v-model="language" placeholder="语言" style="width: 140px">
                        <el-option label="Python" value="python" />
                        <el-option label="Java" value="java" />
                    </el-select>
                </div>
            </template>
            <div class="editor-shell">
                <MonacoEditor v-model="code" :language="language" />
            </div>
        </el-card>
    </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import MonacoEditor from '@/components/MonacoEditor.vue';
import type { MonacoSupportedLanguage } from '@/components/MonacoEditor.vue';

const language = ref<MonacoSupportedLanguage>('python');

const pythonSample = `def greet(name: str) -> str:
    return f"Hello, {name}!"

if __name__ == "__main__":
    print(greet("Monaco"))
`;

const javaSample = `public class Main {
    public static void main(String[] args) {
        System.out.println(greet("Monaco"));
    }

    static String greet(String name) {
        return "Hello, " + name + "!";
    }
}
`;

const code = ref(pythonSample);

watch(language, (lang) => {
    code.value = lang === 'python' ? pythonSample : javaSample;
});
</script>

<style scoped lang="less">
.monaco-demo {
    padding: 16px;
}

.toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
}

.title {
    font-weight: 600;
}

.editor-shell {
    height: 520px;
}
</style>

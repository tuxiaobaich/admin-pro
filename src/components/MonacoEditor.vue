<template>
    <div ref="hostRef" class="monaco-editor-host"></div>
</template>

<script lang="ts">
export type MonacoSupportedLanguage = 'python' | 'java';
</script>

<script setup lang="ts">
import * as monaco from 'monaco-editor';
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';

const props = withDefaults(
    defineProps<{
        modelValue?: string;
        language?: MonacoSupportedLanguage;
        theme?: 'vs' | 'vs-dark' | 'hc-black';
        readOnly?: boolean;
    }>(),
    {
        modelValue: '',
        language: 'python',
        theme: 'vs-dark',
        readOnly: false
    }
);

const emit = defineEmits<{
    'update:modelValue': [value: string];
}>();

const hostRef = ref<HTMLElement | null>(null);
let editor: monaco.editor.IStandaloneCodeEditor | null = null;

onMounted(() => {
    if (!hostRef.value) {
        return;
    }
    editor = monaco.editor.create(hostRef.value, {
        value: props.modelValue,
        language: props.language,
        theme: props.theme,
        readOnly: props.readOnly,
        automaticLayout: true,
        minimap: { enabled: true },
        fontSize: 14,
        scrollBeyondLastLine: false,
        tabSize: 4
    });
    editor.onDidChangeModelContent(() => {
        emit('update:modelValue', editor!.getValue());
    });
});

watch(
    () => props.modelValue,
    (next) => {
        if (!editor) {
            return;
        }
        const current = editor.getValue();
        if (next !== current) {
            editor.setValue(next ?? '');
        }
    }
);

watch(
    () => props.language,
    (lang) => {
        const model = editor?.getModel();
        if (model && lang) {
            monaco.editor.setModelLanguage(model, lang);
        }
    }
);

watch(
    () => props.theme,
    (t) => {
        if (editor && t) {
            monaco.editor.setTheme(t);
        }
    }
);

watch(
    () => props.readOnly,
    (ro) => {
        editor?.updateOptions({ readOnly: ro });
    }
);

onBeforeUnmount(() => {
    editor?.dispose();
    editor = null;
});
</script>

<style scoped lang="less">
.monaco-editor-host {
    width: 100%;
    min-height: 360px;
    height: 100%;
}
</style>

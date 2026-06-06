<template>
    <div ref="editor" class="sql-editor"></div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { EditorView } from '@codemirror/view'
import { EditorState } from '@codemirror/state'
import { basicSetup } from '@codemirror/basic-setup'
import { sql } from '@codemirror/lang-sql'

const editor = ref<HTMLDivElement | null>(null)
let view: EditorView | null = null

onMounted(() => {
  if (editor.value) {
    view = new EditorView({
      state: EditorState.create({
        doc: 'SELECT * FROM users WHERE id = 1;',
        extensions: [basicSetup, sql()]
      }),
      parent: editor.value
    })
  }
})
</script>

<style scoped>
.sql-editor {
  height: 300px;
  border: 1px solid #ccc;
  border-radius: 4px;
  margin-top: 12px;
}
</style>

<template>
  <div>
    <div ref="editor" class="sql-editor"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { EditorView } from '@codemirror/view'
import { EditorState } from '@codemirror/state'
import { basicSetup } from '@codemirror/basic-setup'
import { sql } from '@codemirror/lang-sql'
import { search, highlightSelectionMatches, openSearchPanel } from '@codemirror/search'
// import '@codemirror/view/dist/style/codemirror.css'

const editor = ref<HTMLDivElement | null>(null)
let view: EditorView | null = null

onMounted(() => {
  if (editor.value) {
    view = new EditorView({
      state: EditorState.create({
        doc: 'SELECT * FROM users WHERE id = 1;',
        extensions: [
          basicSetup,
          sql(),
          search({
            top: true
          }),
          highlightSelectionMatches()
        ]
      }),
      parent: editor.value
    })
    // 默认展示搜索面板
    openSearchPanel(view)
  }
})

onBeforeUnmount(() => {
  if (view) {
    view.destroy()
    view = null
  }
})
</script>

<style scoped>
.sql-editor {
  height: 300px;
  border: 1px solid #ccc;
  border-radius: 4px;
  margin-top: 48px;
}
.search-bar {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  background: #f7f7fa;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
  border: 1px solid #e0e0e0;
  padding: 12px 20px 12px 0;
  margin-bottom: 12px;
  margin-top: 0;
}
.search-bar .el-input {
  width: 320px;
}
.search-bar .el-input__inner {
  border-radius: 6px;
  font-size: 15px;
  padding: 6px 12px;
  background: #fff;
  border: 1px solid #dcdfe6;
  transition: border-color 0.2s, box-shadow 0.2s;
}
.search-bar .el-input__inner:focus {
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64,158,255,0.12);
}
.search-bar .el-button {
  border-radius: 6px;
  background: #409eff;
  color: #fff;
  border: none;
  transition: background 0.2s;
}
.search-bar .el-button:hover {
  background: #66b1ff;
}
</style>
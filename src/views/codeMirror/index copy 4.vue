<template>
  <div>
    <el-button @click="showSearchPanel" icon="el-icon-search" size="small" style="margin-bottom: 8px;">搜索</el-button>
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
          search(),
          highlightSelectionMatches()
        ]
      }),
      parent: editor.value
    })
  }
})

function showSearchPanel() {
  if (view) {
    openSearchPanel(view)
    view.focus()
  }
}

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
  margin-top: 12px;
}

/* 美化 CodeMirror 搜索面板 */
:deep(.cm-panel.cm-search) {
  background: #f7f7fa;
  border-radius: 6px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  border: 1px solid #e0e0e0;
  padding: 10px 16px;
  font-size: 14px;
}
:deep(.cm-panel.cm-search input) {
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  padding: 4px 8px;
  font-size: 14px;
  outline: none;
  margin-right: 8px;
}

/* 美化按钮 */
:deep(.cm-panel.cm-search button),
:deep(.cm-panel.cm-search select) {
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  background: #fff;
  padding: 4px 10px;
  margin-right: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: background 0.2s;
}
:deep(.cm-panel.cm-search button:hover),
:deep(.cm-panel.cm-search select:hover) {
  background: #f0f0f0;
}

/* 高亮匹配项颜色 */
:deep(.cm-selectionMatch) {
  background: #ffe58f !important;
  border-radius: 2px;
}

/* 选中项颜色 */
:deep(.cm-selectionMatch-main) {
  background: #ffd666 !important;
  border-radius: 2px;
}

/* 面板关闭按钮美化 */
:deep(.cm-panel.cm-search .cm-panel-close) {
  color: #999;
  font-size: 18px;
  margin-left: 8px;
  cursor: pointer;
  transition: color 0.2s;
}
:deep(.cm-panel.cm-search .cm-panel-close:hover) {
  color: #f56c6c;
}
</style>
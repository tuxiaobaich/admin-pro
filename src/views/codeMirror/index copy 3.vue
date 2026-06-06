<template>
  <div>
    <div style="margin-bottom: 8px;">
      <el-input
        v-model="searchText"
        placeholder="搜索内容"
        size="small"
        style="width: 220px"
        @keyup.enter="doSearch"
        clearable
        @clear="clearSearch"
      >
        <template #append>
          <el-button @click="doSearch" icon="el-icon-search" />
        </template>
      </el-input>
    </div>
    <div ref="editor" class="sql-editor"></div>
  </div>
</template>


<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { EditorView } from '@codemirror/view'
import { EditorState, Text } from '@codemirror/state'
import { basicSetup } from '@codemirror/basic-setup'
import { sql } from '@codemirror/lang-sql'
import { search, setSearchQuery, SearchQuery, highlightSelectionMatches, SearchCursor } from '@codemirror/search'
// import '@codemirror/view/dist/style/codemirror.css'

const editor = ref<HTMLDivElement | null>(null)
let view: EditorView | null = null

const searchText = ref('')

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

function doSearch() {
  if (view) {
    // 设置搜索内容
    view.dispatch({
      effects: setSearchQuery.of(
        new SearchQuery({
          search: searchText.value,
          regexp: false,
          caseSensitive: false,
          wholeWord: false
        })
      )
    })
    // 主动选中第一个匹配项（让高亮立即生效）
    const state = view.state
    const cursor = new SearchCursor(state.doc, searchText.value, 0)
    if (cursor.next()) {
      view.dispatch({
        selection: { anchor: cursor.value.from, head: cursor.value.to },
        scrollIntoView: true
      })
      view.focus()
    }
  }
}

function clearSearch() {
  if (view) {
    view.dispatch({
      effects: setSearchQuery.of(
        new SearchQuery({
          search: ''
        })
      )
    })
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
</style>
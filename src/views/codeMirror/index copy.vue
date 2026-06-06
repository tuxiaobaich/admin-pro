<template>
    <div ref="editor" class="sql-editor"></div>
</template>

<script setup lang="ts">
import {EditorState} from "@codemirror/state"
import {EditorView, keymap} from "@codemirror/view"
import {defaultKeymap} from "@codemirror/commands"

let startState = EditorState.create({
  doc: "Hello World",
  extensions: [keymap.of(defaultKeymap)]
})

let view = new EditorView({
  state: startState,
  parent: document.body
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

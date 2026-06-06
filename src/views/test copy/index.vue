<template>
  <div class="page">
    <aside class="sidebar">
      <h3>画布模板</h3>
      <ul class="menu">
        <li
          v-for="item in menuItems"
          :key="item.id"
          :class="{ active: item.id === selectedId }"
          @click="selectItem(item.id)"
        >
          {{ item.label }}
        </li>
      </ul>
    </aside>

    <main class="canvas-wrap">
      <!-- 使用拆分出的画布组件 -->
      <CanvasPanel
        :template-data="currentTemplate"
        @edge-connected="onEdgeConnected"
      />
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import CanvasPanel from './graphView.vue'
// ...existing imports...

const router = useRouter()
const selectedId = ref<number>(1)

const menuItems = [
  {
    id: 1,
    label: '示例一（可连线）',
    data: {
      nodes: [
        { id: 'n1', x: 80, y: 80, width: 120, height: 40, label: '节点 A' },
        { id: 'n2', x: 320, y: 80, width: 120, height: 40, label: '节点 B' },
        { id: 'n3', x: 200, y: 220, width: 120, height: 40, label: '节点 C' },
      ],
      edges: [
        { source: 'n1', target: 'n2', label: '已连接' }
      ],
    },
  },
  {
    id: 2,
    label: '示例二',
    data: {
      nodes: [
        { id: 'a1', x: 120, y: 120, width: 140, height: 40, label: '节点 1' },
        { id: 'a2', x: 360, y: 120, width: 140, height: 40, label: '节点 2' },
      ],
      edges: [],
    },
  },
]

// 当前模板数据传给子组件
const currentTemplate = computed(() => {
  const item = menuItems.find(i => i.id === selectedId.value)
  return item ? item.data : null
})

const selectItem = (id: number) => {
  if (selectedId.value === id) return
  selectedId.value = id
}

// 子组件连接完成回调（路由跳转或打开配置）
const onEdgeConnected = (payload: { source: string; sourcePort?: string; target: string; targetPort?: string }) => {
  router.push({
    path: '/relationship-config',
    query: {
      source: payload.source,
      sourcePort: payload.sourcePort || '',
      target: payload.target,
      targetPort: payload.targetPort || '',
    },
  })
}
</script>

<style scoped>
/* ...existing styles... */
.page { display:flex; height:100%; gap:12px; padding:12px; box-sizing:border-box; }
.sidebar { width:200px; border:1px solid #e6e6e6; border-radius:6px; padding:12px; background:#fff; }
.menu { list-style:none; padding:0; margin:0; }
.menu li { padding:8px 10px; margin-bottom:6px; cursor:pointer; border-radius:4px; color:#333; }
.menu li.active { background:#f0f6ff; color:#2d6cdf; border:1px solid #e6f0ff; }
.canvas-wrap { flex:1; min-height:600px; border:1px solid #eaeaea; border-radius:6px; overflow:hidden; background:#fafafa; }
</style>
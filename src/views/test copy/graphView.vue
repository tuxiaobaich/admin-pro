<template>
  <div ref="container" class="canvas-panel" />
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { Graph } from '@antv/x6'

const props = defineProps<{ templateData?: { nodes?: any[]; edges?: any[] } | null }>()
const emits = defineEmits<{
  (e: 'edge-connected', payload: { source: string; sourcePort?: string; target: string; targetPort?: string }): void
  (e: 'ready'): void
}>()

const container = ref<HTMLElement | null>(null)
let graph: Graph | null = null

// 右侧端口仍保留，可同时允许吸附到节点边缘
const ports = {
  groups: {
    right: {
      position: 'right',
      attrs: {
        circle: {
          r: 6,
          magnet: true,
          stroke: '#aaa',
          fill: '#fff',
          strokeWidth: 1,
        },
      },
    },
  },
  items: [
    { id: 'port-right', group: 'right' },
  ],
}

function createGraph() {
  if (!container.value) return
  // clean old
  if (graph) {
    try { graph.dispose() } catch {}
    graph = null
    container.value.innerHTML = ''
  }

  graph = new Graph({
    container: container.value,
    width: container.value.clientWidth || 800,
    height: container.value.clientHeight || 600,
    grid: true,
    background: { color: '#F7F9FB' },
    connecting: {
      // 关键：允许以节点（而非仅端口）为连接点，并使用 boundary 使线连接到节点边缘
      allowBlank: false,
      allowNode: true,          // 允许以节点 body 作为连接端点（配合 boundary）
      allowLoop: true,         // 如需允许自连可保留 true
      highlight: true,
      snap: true,
      connectionPoint: 'boundary', // 使用边界点，连线会贴合节点边缘
      // validateConnection：只要 sourceCell && targetCell 就允许（端口或节点边缘）
      validateConnection({ sourceCell, targetCell }) {
        return !!sourceCell && !!targetCell
      },
      createEdge() {
        return graph!.createEdge({
          attrs: {
            line: {
              stroke: '#A2B1DD',
              strokeWidth: 2,
              targetMarker: {
                name: 'classic',
                width: 8,
                height: 8,
                fill: '#A2B1DD',
              },
            },
          },
        })
      },
    },
  })

  // handle connected
  graph.on('edge:connected', ({ edge }) => {
    try {
      const src = (edge.getSource() as any)
      const tgt = (edge.getTarget() as any)
      const srcCell = src?.cell
      const tgtCell = tgt?.cell
      const srcPort = src?.port
      const tgtPort = tgt?.port

      // 要求 source/target 都存在
      if (!srcCell || !tgtCell) {
        try { edge.remove() } catch {}
        return
      }

      // 删除临时边并通知父组件（父组件可据此跳转或打开配置弹窗）
      try { edge.remove() } catch {}
      emits('edge-connected', {
        source: String(srcCell),
        sourcePort: String(srcPort || ''),
        target: String(tgtCell),
        targetPort: String(tgtPort || ''),
      })
    } catch (err) {
      try { edge.remove() } catch {}
    }
  })

  emits('ready')
}

function renderTemplate(data?: { nodes?: any[]; edges?: any[] } | null) {
  if (!graph || !container.value) return
  // clear existing elements
  graph.clearCells()
  if (!data) return

  // add nodes with ports
  data.nodes?.forEach(n => {
    graph!.addNode({
      id: n.id,
      x: n.x,
      y: n.y,
      width: n.width || 120,
      height: n.height || 40,
      attrs: {
        // body 保持 magnet: false 时，连接点仍可靠 boundary 吸附到边缘；
        // 如需从节点任意处发起连线可把 body 的 magnet 改为 true
        body: { stroke: '#5B8FF9', fill: '#E6F0FF', rx: 6, ry: 6 },
        label: { text: n.label, fill: '#102A43', fontSize: 14 },
      },
      ports,
    })
  })

  // add edges (support ports if provided)
  data.edges?.forEach(e => {
    const source = e.sourcePort ? { cell: e.source, port: e.sourcePort } : e.source
    const target = e.targetPort ? { cell: e.target, port: e.targetPort } : e.target
    graph!.addEdge({
      source,
      target,
      attrs: {
        line: { stroke: '#C2C9FF', strokeWidth: 2, targetMarker: { name: 'classic', fill: '#C2C9FF' } },
      },
      labels: e.label ? [{ attrs: { label: { text: e.label, fill: '#6a6a6a' } } }] : undefined,
    })
  })

  // center view
  try { graph.centerContent() } catch {}
}

onMounted(() => {
  createGraph()
  renderTemplate(props.templateData)
})

onBeforeUnmount(() => {
  if (graph) {
    try { graph.dispose() } catch {}
    graph = null
  }
})

// re-render when data changes
watch(() => props.templateData, (v) => {
  if (!graph) createGraph()
  renderTemplate(v)
})
</script>

<style scoped>
.canvas-panel {
  width: 100%;
  height: 100%;
  min-height: 600px;
  background: transparent;
}
</style>
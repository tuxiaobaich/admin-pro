<template>
  <div class="app">
    <div class="header">
      <h1>Vue3 + ZRender + X6 力导向图</h1>
      <div class="controls">
        <button @click="toggleLayout" :class="{ active: isLayoutRunning }">
          {{ isLayoutRunning ? '停止布局' : '开始布局' }}
        </button>
        <button @click="addNode">添加节点</button>
        <button @click="resetGraph">重置图形</button>
        <button @click="exportData">导出数据</button>
      </div>
      <div class="stats">
        <span>节点: {{ graphData.nodes.length }}</span>
        <span>边: {{ graphData.edges.length }}</span>
        <span>状态: {{ isLayoutRunning ? '运行中' : '已停止' }}</span>
      </div>
    </div>

    <div class="main-content">
      <!-- ZRender 渲染区域 -->
      <div class="render-area">
        <div class="canvas-container">
          <div ref="zrenderContainer" class="zrender-canvas"></div>
          <div class="canvas-overlay">
            <div class="tooltip" v-if="hoverNode" :style="tooltipStyle">
              <h3>{{ hoverNode.label }}</h3>
              <p>ID: {{ hoverNode.id }}</p>
              <p>连接数: {{ getNodeDegree(hoverNode.id) }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- X6 图编辑区域 -->
      <div class="x6-area">
        <div ref="x6Container" class="x6-container"></div>
      </div>

      <!-- 控制面板 -->
      <div class="control-panel">
        <div class="panel-section">
          <h3>布局参数</h3>
          <div class="param-control">
            <label>斥力强度:</label>
            <input type="range" min="1" max="500" v-model="layoutParams.repulsion" @input="updateLayoutParams">
            <span>{{ layoutParams.repulsion }}</span>
          </div>
          <div class="param-control">
            <label>引力强度:</label>
            <input type="range" min="0.01" max="0.5" step="0.01" v-model="layoutParams.stiffness" @input="updateLayoutParams">
            <span>{{ layoutParams.stiffness }}</span>
          </div>
          <div class="param-control">
            <label>阻尼系数:</label>
            <input type="range" min="0.1" max="0.9" step="0.05" v-model="layoutParams.damping" @input="updateLayoutParams">
            <span>{{ layoutParams.damping }}</span>
          </div>
        </div>

        <div class="panel-section">
          <h3>节点信息</h3>
          <div v-if="selectedNode" class="node-info">
            <p><strong>ID:</strong> {{ selectedNode.id }}</p>
            <p><strong>标签:</strong> {{ selectedNode.label }}</p>
            <p><strong>位置:</strong> ({{ Math.round(selectedNode.x) }}, {{ Math.round(selectedNode.y) }})</p>
            <button @click="fixNode(selectedNode)">
              {{ selectedNode.fixed ? '解除固定' : '固定位置' }}
            </button>
            <button @click="removeNode(selectedNode)" class="danger">删除节点</button>
          </div>
          <p v-else class="no-selection">点击节点查看详情</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { Graph } from '@antv/x6'
import * as zrender from 'zrender'

export default {
  name: 'ForceDirectedGraph',
  setup() {
    // 引用DOM元素
    const zrenderContainer = ref(null)
    const x6Container = ref(null)
    
    // 响应式数据
    const graphData = reactive({
      nodes: [],
      edges: []
    })
    
    const isLayoutRunning = ref(false)
    const hoverNode = ref(null)
    const selectedNode = ref(null)
    const tooltipStyle = reactive({
      left: '0px',
      top: '0px'
    })
    
    const layoutParams = reactive({
      repulsion: 100,
      stiffness: 0.1,
      damping: 0.6
    })

    // 实例变量
    let zr = null
    let x6Graph = null
    let forceLayout = null
    let graphRenderer = null

    // 初始化示例数据
    const initSampleData = () => {
      const nodes = []
      const edges = []
      
      // 创建中心节点
      nodes.push({
        id: 'center',
        x: 400,
        y: 300,
        size: 35,
        color: '#ff6b6b',
        label: '中心节点',
        fixed: false
      })
      
      // 创建周围节点
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2
        const radius = 150
        nodes.push({
          id: `node${i}`,
          x: 400 + Math.cos(angle) * radius,
          y: 300 + Math.sin(angle) * radius,
          size: 25 + Math.random() * 10,
          color: `hsl(${i * 45}, 70%, 60%)`,
          label: `节点 ${i + 1}`,
          fixed: false
        })
        
        // 连接到中心节点
        edges.push({
          id: `edge${i}`,
          source: 'center',
          target: `node${i}`,
          weight: 1,
          style: { stroke: '#999', lineWidth: 2 }
        })
        
        // 随机创建一些额外连接
        if (i > 0 && Math.random() > 0.7) {
          edges.push({
            id: `extra${i}`,
            source: `node${i-1}`,
            target: `node${i}`,
            weight: 0.5,
            style: { stroke: '#666', lineWidth: 1 }
          })
        }
      }
      
      graphData.nodes = nodes
      graphData.edges = edges
    }

    // 力导向布局类
    class ForceLayout {
      constructor(nodes, edges, options = {}) {
        this.nodes = nodes
        this.edges = edges
        this.options = { ...options }
        this.animationFrameId = null
        this.onUpdate = null
      }

      calculateForces() {
        const { repulsion, stiffness } = this.options
        
        // 重置力
        this.nodes.forEach(node => {
          if (!node.fixed) {
            node.fx = 0
            node.fy = 0
          }
        })

        // 节点间斥力
        for (let i = 0; i < this.nodes.length; i++) {
          for (let j = i + 1; j < this.nodes.length; j++) {
            const node1 = this.nodes[i]
            const node2 = this.nodes[j]
            
            if (node1.fixed && node2.fixed) continue
            
            const dx = node2.x - node1.x
            const dy = node2.y - node1.y
            const distance = Math.sqrt(dx * dx + dy * dy) || 1
            
            const force = repulsion / (distance * distance)
            const fx = force * dx / distance
            const fy = force * dy / distance
            
            if (!node1.fixed) {
              node1.fx -= fx
              node1.fy -= fy
            }
            if (!node2.fixed) {
              node2.fx += fx
              node2.fy += fy
            }
          }
        }

        // 边引力
        this.edges.forEach(edge => {
          const sourceNode = this.nodes.find(n => n.id === edge.source)
          const targetNode = this.nodes.find(n => n.id === edge.target)
          if (!sourceNode || !targetNode) return

          const dx = targetNode.x - sourceNode.x
          const dy = targetNode.y - sourceNode.y
          const distance = Math.sqrt(dx * dx + dy * dy) || 1
          
          const force = stiffness * distance
          const fx = force * dx / distance
          const fy = force * dy / distance
          
          if (!sourceNode.fixed) {
            sourceNode.fx += fx
            sourceNode.fy += fy
          }
          if (!targetNode.fixed) {
            targetNode.fx -= fx
            targetNode.fy -= fy
          }
        })
      }

      updatePositions() {
        const { damping } = this.options
        
        this.nodes.forEach(node => {
          if (node.fixed) return
          
          // 限制最大速度
          const maxSpeed = 10
          const vx = Math.max(-maxSpeed, Math.min(maxSpeed, node.fx * damping))
          const vy = Math.max(-maxSpeed, Math.min(maxSpeed, node.fy * damping))
          
          node.x += vx
          node.y += vy
          
          // 边界约束
          const padding = 50
          node.x = Math.max(padding, Math.min(750, node.x))
          node.y = Math.max(padding, Math.min(550, node.y))
        })
      }

      start() {
        const animate = () => {
          this.calculateForces()
          this.updatePositions()
          
          if (this.onUpdate) {
            this.onUpdate()
          }
          
          this.animationFrameId = requestAnimationFrame(animate)
        }
        animate()
      }

      stop() {
        if (this.animationFrameId) {
          cancelAnimationFrame(this.animationFrameId)
          this.animationFrameId = null
        }
      }

      updateParams(newParams) {
        Object.assign(this.options, newParams)
      }
    }

    // 图形渲染类
    class GraphRenderer {
      constructor(zr) {
        this.zr = zr
        this.nodeShapes = new Map()
        this.edgeShapes = new Map()
        this.hoveredNode = null
        this.selectedNode = null
      }

      renderNodes(nodes, onNodeHover, onNodeClick) {
        // 清除现有节点
        this.nodeShapes.forEach(shape => this.zr.remove(shape))
        this.nodeShapes.clear()

        nodes.forEach(node => {
          const circle = new zrender.Circle({
            shape: { 
              cx: node.x, 
              cy: node.y, 
              r: node.size || 20 
            },
            style: { 
              fill: node.color || '#1890ff', 
              stroke: this.selectedNode === node ? '#ffeb3b' : '#fff',
              lineWidth: this.selectedNode === node ? 4 : 2
            },
            draggable: true,
            position: [node.x, node.y],
            zlevel: 2
          })

          // 添加文本标签
          const text = new zrender.Text({
            style: {
              text: node.label || node.id,
              fill: '#2c3e50',
              fontSize: 12,
              fontWeight: 'bold',
              textBackgroundColor: 'rgba(255,255,255,0.8)',
              textPadding: [2, 4]
            },
            position: [node.x, node.y + node.size + 10],
            zlevel: 3
          })

          // 鼠标事件
          circle.on('mouseover', (e) => {
            circle.attr('style', {
              fill: node.color,
              stroke: '#ffeb3b',
              lineWidth: 3
            })
            onNodeHover(node)
          })

          circle.on('mouseout', () => {
            circle.attr('style', {
              fill: node.color,
              stroke: this.selectedNode === node ? '#ffeb3b' : '#fff',
              lineWidth: this.selectedNode === node ? 4 : 2
            })
            onNodeHover(null)
          })

          circle.on('click', () => {
            onNodeClick(node)
          })

          circle.on('drag', (e) => {
            node.x = e.target.position[0]
            node.y = e.target.position[1]
            text.attr('position', [node.x, node.y + node.size + 10])
          })

          this.zr.add(circle)
          this.zr.add(text)
          this.nodeShapes.set(node.id, { circle, text })
        })
      }

      renderEdges(edges, nodes) {
        // 清除现有边
        this.edgeShapes.forEach(shape => this.zr.remove(shape))
        this.edgeShapes.clear()

        edges.forEach(edge => {
          const sourceNode = nodes.find(n => n.id === edge.source)
          const targetNode = nodes.find(n => n.id === edge.target)
          if (!sourceNode || !targetNode) return

          const line = new zrender.Line({
            shape: {
              x1: sourceNode.x, 
              y1: sourceNode.y,
              x2: targetNode.x, 
              y2: targetNode.y
            },
            style: {
              stroke: edge.style?.stroke || '#999',
              lineWidth: edge.style?.lineWidth || 2,
              lineDash: edge.style?.lineDash
            },
            zlevel: 1
          })

          this.zr.add(line)
          this.edgeShapes.set(edge.id, line)
        })
      }

      updateGraph(nodes, edges, onNodeHover, onNodeClick) {
        this.renderNodes(nodes, onNodeHover, onNodeClick)
        this.renderEdges(edges, nodes)
      }

      setSelectedNode(node) {
        this.selectedNode = node
      }
    }

    // 初始化ZRender
    const initZRender = () => {
      if (!zrenderContainer.value) return
      
      zr = zrender.init(zrenderContainer.value, {
        renderer: 'canvas',
        width: 800,
        height: 600
      })
      
      graphRenderer = new GraphRenderer(zr)
    }

    // 初始化X6
    const initX6 = () => {
      if (!x6Container.value) return
      
      x6Graph = new Graph({
        container: x6Container.value,
        width: 800,
        height: 600,
        grid: true,
        interacting: false, // 禁用交互，由ZRender处理
        background: {
          color: '#fafafa'
        }
      })
    }

    // 初始化力导向布局
    const initForceLayout = () => {
      forceLayout = new ForceLayout(
        graphData.nodes,
        graphData.edges,
        { ...layoutParams }
      )
      
      forceLayout.onUpdate = () => {
        graphRenderer.updateGraph(
          graphData.nodes, 
          graphData.edges,
          handleNodeHover,
          handleNodeClick
        )
        syncToX6()
      }
    }

    // 同步数据到X6
    const syncToX6 = () => {
      if (!x6Graph) return
      
      x6Graph.clearCells()
      
      // 添加节点到X6
      graphData.nodes.forEach(node => {
        x6Graph.addNode({
          id: node.id,
          x: node.x - node.size,
          y: node.y - node.size,
          width: node.size * 2,
          height: node.size * 2,
          shape: 'circle',
          attrs: {
            body: {
              fill: node.color,
              stroke: selectedNode.value === node ? '#ffeb3b' : '#fff',
              strokeWidth: selectedNode.value === node ? 4 : 2
            },
            label: {
              text: node.label,
              fontSize: 12,
              fontWeight: 'bold'
            }
          }
        })
      })
      
      // 添加边到X6
      graphData.edges.forEach(edge => {
        x6Graph.addEdge({
          id: edge.id,
          source: { cell: edge.source },
          target: { cell: edge.target },
          attrs: {
            line: {
              stroke: edge.style?.stroke || '#999',
              strokeWidth: edge.style?.lineWidth || 2
            }
          }
        })
      })
    }

    // 事件处理函数
    const handleNodeHover = (node) => {
      hoverNode.value = node
      if (node) {
        tooltipStyle.left = `${node.x + 20}px`
        tooltipStyle.top = `${node.y - 20}px`
      }
    }

    const handleNodeClick = (node) => {
      selectedNode.value = node
      graphRenderer.setSelectedNode(node)
      graphRenderer.updateGraph(
        graphData.nodes, 
        graphData.edges,
        handleNodeHover,
        handleNodeClick
      )
    }

    // 控制函数
    const toggleLayout = () => {
      if (isLayoutRunning.value) {
        forceLayout.stop()
      } else {
        forceLayout.start()
      }
      isLayoutRunning.value = !isLayoutRunning.value
    }

    const addNode = () => {
      const newNode = {
        id: `node_${Date.now()}`,
        x: 100 + Math.random() * 600,
        y: 100 + Math.random() * 400,
        size: 20 + Math.random() * 15,
        color: `hsl(${Math.random() * 360}, 70%, 60%)`,
        label: `新节点 ${graphData.nodes.length + 1}`,
        fixed: false
      }
      
      graphData.nodes.push(newNode)
      
      // 随机连接到现有节点
      if (graphData.nodes.length > 1) {
        const randomTarget = graphData.nodes[
          Math.floor(Math.random() * (graphData.nodes.length - 1))
        ]
        graphData.edges.push({
          id: `edge_${Date.now()}`,
          source: newNode.id,
          target: randomTarget.id,
          weight: 1,
          style: { stroke: '#999', lineWidth: 2 }
        })
      }
      
      if (isLayoutRunning.value) {
        forceLayout.stop()
        forceLayout = new ForceLayout(
          graphData.nodes,
          graphData.edges,
          { ...layoutParams }
        )
        forceLayout.onUpdate = () => {
          graphRenderer.updateGraph(
            graphData.nodes, 
            graphData.edges,
            handleNodeHover,
            handleNodeClick
          )
          syncToX6()
        }
        forceLayout.start()
      } else {
        graphRenderer.updateGraph(
          graphData.nodes, 
          graphData.edges,
          handleNodeHover,
          handleNodeClick
        )
        syncToX6()
      }
    }

    const resetGraph = () => {
      if (forceLayout) {
        forceLayout.stop()
      }
      isLayoutRunning.value = false
      selectedNode.value = null
      hoverNode.value = null
      initSampleData()
      graphRenderer.updateGraph(
        graphData.nodes, 
        graphData.edges,
        handleNodeHover,
        handleNodeClick
      )
      syncToX6()
    }

    const exportData = () => {
      const data = {
        nodes: graphData.nodes,
        edges: graphData.edges,
        layoutParams: { ...layoutParams }
      }
      console.log('导出数据:', data)
      alert('数据已导出到控制台，请查看开发者工具')
    }

    const updateLayoutParams = () => {
      if (forceLayout) {
        forceLayout.updateParams({ ...layoutParams })
      }
    }

    const fixNode = (node) => {
      node.fixed = !node.fixed
      graphRenderer.updateGraph(
        graphData.nodes, 
        graphData.edges,
        handleNodeHover,
        handleNodeClick
      )
    }

    const removeNode = (node) => {
      const nodeIndex = graphData.nodes.findIndex(n => n.id === node.id)
      if (nodeIndex > -1) {
        graphData.nodes.splice(nodeIndex, 1)
        // 移除相关边
        graphData.edges = graphData.edges.filter(
          edge => edge.source !== node.id && edge.target !== node.id
        )
        selectedNode.value = null
        
        if (isLayoutRunning.value) {
          forceLayout.stop()
          forceLayout = new ForceLayout(
            graphData.nodes,
            graphData.edges,
            { ...layoutParams }
          )
          forceLayout.onUpdate = () => {
            graphRenderer.updateGraph(
              graphData.nodes, 
              graphData.edges,
              handleNodeHover,
              handleNodeClick
            )
            syncToX6()
          }
          forceLayout.start()
        } else {
          graphRenderer.updateGraph(
            graphData.nodes, 
            graphData.edges,
            handleNodeHover,
            handleNodeClick
          )
          syncToX6()
        }
      }
    }

    const getNodeDegree = (nodeId) => {
      return graphData.edges.filter(
        edge => edge.source === nodeId || edge.target === nodeId
      ).length
    }

    // 生命周期
    onMounted(() => {
      nextTick(() => {
        initZRender()
        initX6()
        initSampleData()
        initForceLayout()
        
        graphRenderer.updateGraph(
          graphData.nodes, 
          graphData.edges,
          handleNodeHover,
          handleNodeClick
        )
        syncToX6()
      })
    })

    onUnmounted(() => {
      if (forceLayout) {
        forceLayout.stop()
      }
      if (zr) {
        zr.dispose()
      }
      if (x6Graph) {
        x6Graph.dispose()
      }
    })

    return {
      // 引用
      zrenderContainer,
      x6Container,
      
      // 响应式数据
      graphData,
      isLayoutRunning,
      hoverNode,
      selectedNode,
      tooltipStyle,
      layoutParams,
      
      // 方法
      toggleLayout,
      addNode,
      resetGraph,
      exportData,
      updateLayoutParams,
      fixNode,
      removeNode,
      getNodeDegree
    }
  }
}
</script>

<style scoped>
.app {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f5f7fa;
}

.header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.header h1 {
  margin-bottom: 15px;
  font-size: 24px;
  font-weight: 600;
}

.controls {
  display: flex;
  gap: 10px;
  margin-bottom: 10px;
}

.controls button {
  padding: 8px 16px;
  border: none;
  border-radius: 6px;
  background: rgba(255,255,255,0.2);
  color: white;
  cursor: pointer;
  transition: all 0.3s ease;
  font-weight: 500;
}

.controls button:hover {
  background: rgba(255,255,255,0.3);
  transform: translateY(-2px);
}

.controls button.active {
  background: #ff6b6b;
  box-shadow: 0 4px 15px rgba(255,107,107,0.4);
}

.controls button.danger {
  background: #ff4757;
}

.stats {
  display: flex;
  gap: 20px;
  font-size: 14px;
  opacity: 0.9;
}

.main-content {
  flex: 1;
  display: grid;
  grid-template-columns: 1fr 300px;
  grid-template-rows: 1fr auto;
  gap: 20px;
  padding: 20px;
  overflow: hidden;
}

.render-area {
  grid-column: 1;
  grid-row: 1;
  background: white;
  border-radius: 10px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.1);
  overflow: hidden;
}

.canvas-container {
  position: relative;
  width: 100%;
  height: 100%;
}

.zrender-canvas {
  width: 100%;
  height: 100%;
  background: white;
}

.canvas-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
}

.tooltip {
  position: absolute;
  background: rgba(255,255,255,0.95);
  border: 2px solid #667eea;
  border-radius: 8px;
  padding: 12px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.2);
  pointer-events: none;
  z-index: 1000;
  min-width: 150px;
}

.tooltip h3 {
  margin: 0 0 8px 0;
  color: #2c3e50;
  font-size: 14px;
}

.tooltip p {
  margin: 4px 0;
  color: #666;
  font-size: 12px;
}

.x6-area {
  grid-column: 1;
  grid-row: 2;
  background: white;
  border-radius: 10px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.1);
  overflow: hidden;
  height: 200px;
}

.x6-container {
  width: 100%;
  height: 100%;
}

.control-panel {
  grid-column: 2;
  grid-row: 1 / span 2;
  background: white;
  border-radius: 10px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.1);
  padding: 20px;
  overflow-y: auto;
}

.panel-section {
  margin-bottom: 25px;
}

.panel-section h3 {
  margin-bottom: 15px;
  color: #2c3e50;
  font-size: 16px;
  font-weight: 600;
  border-bottom: 2px solid #667eea;
  padding-bottom: 5px;
}

.param-control {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
  gap: 10px;
}

.param-control label {
  min-width: 80px;
  font-size: 14px;
  color: #555;
}

.param-control input {
  flex: 1;
}

.param-control span {
  min-width: 40px;
  text-align: right;
  font-size: 14px;
  color: #667eea;
  font-weight: 600;
}

.node-info {
  background: #f8f9fa;
  padding: 15px;
  border-radius: 8px;
  border-left: 4px solid #667eea;
}

.node-info p {
  margin: 8px 0;
  font-size: 14px;
}

.node-info button {
  margin-right: 10px;
  margin-top: 10px;
  padding: 6px 12px;
  border: none;
  border-radius: 4px;
  background: #667eea;
  color: white;
  cursor: pointer;
  font-size: 12px;
}

.node-info button.danger {
  background: #ff4757;
}

.no-selection {
  color: #999;
  font-style: italic;
  text-align: center;
  padding: 20px;
}
</style>
'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  BackgroundVariant,
  Panel,
  Connection,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { Button } from '@/components/ui/button'
import { Plus, Sparkles, LayoutTemplate, Copy, Trash2, Settings } from 'lucide-react'
import ActionNode from './nodes/ActionNode'
import TriggerNode from './nodes/TriggerNode'
import ConfigPanel from './ConfigPanel'
import AIWorkflowGenerator from './AIWorkflowGenerator'
import TemplateStoreModal from './TemplateStoreModal'
import NodeSelector from './nodes/NodeSelector'
import { Node } from '@xyflow/react'

const initialNodes = [
  { id: '1', position: { x: 0, y: 0 }, data: { label: 'Start Trigger', type: 'event' }, type: 'trigger' },
]

const nodeTypes = {
  action: ActionNode,
  trigger: TriggerNode,
}

interface WorkflowBuilderProps {
    path?: string
    initialData?: {
      nodes: any[]
      edges: any[]
    }
    onChange?: (data: { nodes: any[], edges: any[] }) => void
}

export default function WorkflowBuilder({ path, initialData, onChange }: WorkflowBuilderProps) {
  console.log('WorkflowBuilder initialized with:', { path, initialData, nodeTypes });
  
  // Use local state for standalone usage
  const [localData, setLocalData] = useState(initialData || { nodes: initialNodes, edges: [] })
  
  const currentData = localData
  const setCurrentData = (data: any) => {
    setLocalData(data)
    onChange?.(data)
  }
  
  // Initialize state from data source
  const [nodes, setNodes, onNodesChange] = useNodesState(currentData?.nodes || initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(currentData?.edges || [])
  const [selectedNodeId, setSelectedNodeId] = React.useState<string | null>(null)
  
  const [isAIModalOpen, setIsAIModalOpen] = React.useState(false)
  const [isTemplateModalOpen, setIsTemplateModalOpen] = React.useState(false)
  const [isNodeSelectorOpen, setIsNodeSelectorOpen] = React.useState(false)
  const [menu, setMenu] = React.useState<any>(null)
  
  // Debounce ref to prevent too many updates
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)

  // Sync changes back to data source
  useEffect(() => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
      
      timeoutRef.current = setTimeout(() => {
          const newData = { nodes, edges }
          setCurrentData(newData)
          onChange?.(newData)
      }, 500) // 500ms debounce

      return () => {
          if (timeoutRef.current) clearTimeout(timeoutRef.current)
      }
  }, [nodes, edges, setCurrentData, onChange])

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges],
  )

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.key === 'd') {
        // Ctrl+D for duplicate
        event.preventDefault()
        onDuplicateNode()
      } else {
        switch (event.key) {
          case 'Delete':
          case 'Backspace':
            if (selectedNodeId) {
              event.preventDefault()
              const nodeToDelete = nodes.find(n => n.id === selectedNodeId)
              if (nodeToDelete) {
                onNodesDelete([nodeToDelete])
              }
            }
            break
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [selectedNodeId, nodes])

  const onAddNode = () => {
    console.log('onAddNode called - opening node selector');
    setIsNodeSelectorOpen(true)
  }

  const onSelectNode = (nodeType: 'trigger' | 'action', nodeData: any) => {
    console.log('onSelectNode called:', { nodeType, nodeData });
    const id = Math.random().toString(36).substr(2, 9)
    const newNode = {
      id,
      position: { x: Math.random() * 400 + 100, y: Math.random() * 400 + 100 },
      data: nodeData,
      type: nodeType,
    }
    console.log('Creating new node:', newNode);
    setNodes((nds) => nds.concat(newNode))
  }

  const handleImportWorkflow = (newNodes: any[], newEdges: any[]) => {
    // Generate unique IDs for imported nodes to avoid conflicts
    const existingNodeIds = new Set(nodes.map(n => n.id))
    const existingEdgeIds = new Set(edges.map(e => e.id))

    const processedNodes = newNodes.map(node => {
      let newId = node.id
      let counter = 1

      // Ensure unique node ID
      while (existingNodeIds.has(newId)) {
        newId = `${node.id}_${counter}`
        counter++
      }

      return {
        ...node,
        id: newId,
        // Offset position to avoid overlap
        position: {
          x: node.position.x + Math.random() * 50,
          y: node.position.y + Math.random() * 50
        }
      }
    })

    const processedEdges = newEdges.map(edge => {
      let newId = edge.id
      let counter = 1

      // Ensure unique edge ID
      while (existingEdgeIds.has(newId)) {
        newId = `${edge.id}_${counter}`
        counter++
      }

      // Update edge source/target to match new node IDs
      const sourceNode = processedNodes.find(n => n.id.includes(edge.source.split('_')[0]))
      const targetNode = processedNodes.find(n => n.id.includes(edge.target.split('_')[0]))

      return {
        ...edge,
        id: newId,
        source: sourceNode?.id || edge.source,
        target: targetNode?.id || edge.target
      }
    })

    setNodes(nds => [...nds, ...processedNodes])
    setEdges(eds => [...eds, ...processedEdges])
  }

  const onNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    setSelectedNodeId(node.id)
  }, [])

  const onPaneClick = useCallback(() => {
    setSelectedNodeId(null)
  }, [])

  const onNodeContextMenu = useCallback(
    (event: React.MouseEvent, node: Node) => {
      console.log('onNodeContextMenu called:', { event, node });
      event.preventDefault()
      setSelectedNodeId(node.id)
      setMenu({
        id: 'node-context',
        top: event.clientY,
        left: event.clientX,
        nodeId: node.id,
      })
    },
    [setSelectedNodeId]
  )

  const onPaneContextMenu = useCallback(
    (event: MouseEvent | React.MouseEvent) => {
      console.log('onPaneContextMenu called:', { event });
      event.preventDefault()
      setMenu({
        id: 'pane-context',
        top: event.clientY,
        left: event.clientX,
      })
    },
    []
  )

  const onNodesDelete = useCallback((nodesToDelete: Node[]) => {
    setNodes((nds) => nds.filter((node) => !nodesToDelete.some((n) => n.id === node.id)))
    setEdges((eds) => eds.filter((edge) => 
      !nodesToDelete.some((node) => edge.source === node.id || edge.target === node.id)
    ))
    if (selectedNodeId && nodesToDelete.some((n) => n.id === selectedNodeId)) {
      setSelectedNodeId(null)
    }
  }, [selectedNodeId, setNodes, setEdges])

  const onDuplicateNode = useCallback(() => {
    if (!selectedNodeId) return

    const nodeToDuplicate = nodes.find(n => n.id === selectedNodeId)
    if (!nodeToDuplicate) return

    const id = Math.random().toString(36).substr(2, 9)
    const duplicatedNode = {
      ...nodeToDuplicate,
      id,
      position: {
        x: nodeToDuplicate.position.x + 50,
        y: nodeToDuplicate.position.y + 50
      },
      data: { ...nodeToDuplicate.data } // Deep copy data
    }

    setNodes((nds) => [...nds, duplicatedNode])
  }, [selectedNodeId, nodes, setNodes])

  const onNodeUpdate = useCallback((nodeId: string, newData: any) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === nodeId) {
          return { ...node, data: newData }
        }
        return node
      })
    )
  }, [setNodes])

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) || null

  const onCloseContextMenu = useCallback(() => {
    setMenu(null)
  }, [])

  // Close context menu on outside click
  useEffect(() => {
    const handleClickOutside = () => {
      setMenu(null)
    }
    if (menu) {
      document.addEventListener('click', handleClickOutside)
      return () => document.removeEventListener('click', handleClickOutside)
    }
  }, [menu])

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey) {
        switch (event.key) {
          case 'd':
            event.preventDefault()
            onDuplicateNode()
            break
          case 'Delete':
          case 'Backspace':
            if (selectedNodeId) {
              event.preventDefault()
              const nodeToDelete = nodes.find(n => n.id === selectedNodeId)
              if (nodeToDelete) {
                onNodesDelete([nodeToDelete])
              }
            }
            break
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [selectedNodeId, nodes, onDuplicateNode, onNodesDelete])

  return (
    <div className="h-[600px] w-full border rounded-lg bg-white relative flex overflow-hidden">
      <div className="flex-1 relative h-full">
        <div className="absolute top-0 left-0 right-0 z-10 p-2 bg-gray-50 border-b flex justify-between items-center">
            <span className="text-sm font-medium text-gray-500">Workflow Builder</span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setIsTemplateModalOpen(true)}>
                <LayoutTemplate className="w-4 h-4 mr-2" />
                Templates
              </Button>
              <Button variant="outline" size="sm" onClick={() => setIsAIModalOpen(true)} className="text-purple-600 border-purple-200 hover:bg-purple-50">
                <Sparkles className="w-4 h-4 mr-2" />
                AI Generate
              </Button>
            </div>
        </div>
        <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            onPaneClick={onPaneClick}
            onNodesDelete={onNodesDelete}
            onNodeContextMenu={onNodeContextMenu}
            onPaneContextMenu={onPaneContextMenu}
            nodeTypes={nodeTypes}
            fitView
            className="bg-gray-50"
            deleteKeyCode="Delete"
        >
            <Controls showZoom={true} showFitView={true} showInteractive={true} />
            <MiniMap />
            <Background variant={BackgroundVariant.Dots} gap={12} size={1} />
            
            <Panel position="top-right" className="flex gap-2 mt-12">
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={onDuplicateNode}
                  disabled={!selectedNodeId}
                  title="Duplicate selected node (Ctrl+D)"
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Duplicate
                </Button>
                <Button size="sm" onClick={onAddNode} title="Add new node">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Node
                </Button>
            </Panel>
        </ReactFlow>

        {/* Context Menus - Render outside ReactFlow for proper z-index */}
        {menu && menu.id === 'node-context' && (
          <div
            className="fixed z-[9999] bg-white border border-gray-200 rounded-md shadow-lg py-1 min-w-[160px]"
            style={{ top: menu.top, left: menu.left }}
          >
            <button
              className="w-full text-left px-3 py-2 hover:bg-gray-100 flex items-center"
              onClick={() => {
                onDuplicateNode()
                onCloseContextMenu()
              }}
            >
              <Copy className="w-4 h-4 mr-2" />
              Duplicate
            </button>
            <button
              className="w-full text-left px-3 py-2 hover:bg-gray-100 flex items-center text-red-600"
              onClick={() => {
                const nodeToDelete = nodes.find(n => n.id === menu.nodeId)
                if (nodeToDelete) {
                  onNodesDelete([nodeToDelete])
                }
                onCloseContextMenu()
              }}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </button>
          </div>
        )}

        {menu && menu.id === 'pane-context' && (
          <div
            className="fixed z-[9999] bg-white border border-gray-200 rounded-md shadow-lg py-1 min-w-[160px]"
            style={{ top: menu.top, left: menu.left }}
          >
            <button
              className="w-full text-left px-3 py-2 hover:bg-gray-100 flex items-center"
              onClick={() => {
                onAddNode()
                onCloseContextMenu()
              }}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Node
            </button>
          </div>
        )}
      </div>
      <ConfigPanel selectedNode={selectedNode} onChange={onNodeUpdate} />
      
      <AIWorkflowGenerator 
        isOpen={isAIModalOpen} 
        onClose={() => setIsAIModalOpen(false)} 
        onGenerateWorkflow={handleImportWorkflow} 
      />
      
      <TemplateStoreModal 
        isOpen={isTemplateModalOpen} 
        onClose={() => setIsTemplateModalOpen(false)} 
        onInstallTemplate={handleImportWorkflow} 
      />

      <NodeSelector
        isOpen={isNodeSelectorOpen}
        onClose={() => setIsNodeSelectorOpen(false)}
        onSelectNode={onSelectNode}
      />

      {/* Context Menus - Render outside ReactFlow for proper z-index */}
      {menu && menu.id === 'node-context' && (
        <div
          className="fixed z-[9999] bg-white border border-gray-200 rounded-md shadow-lg py-1 min-w-[160px]"
          style={{ top: menu.top, left: menu.left }}
        >
          {(() => { console.log('Rendering node context menu:', menu); return null; })()}
          <button
            className="w-full text-left px-3 py-2 hover:bg-gray-100 flex items-center"
            onClick={() => {
              console.log('Duplicate node clicked');
              onDuplicateNode()
              onCloseContextMenu()
            }}
          >
            <Copy className="w-4 h-4 mr-2" />
            Duplicate
          </button>
          <button
            className="w-full text-left px-3 py-2 hover:bg-gray-100 flex items-center text-red-600"
            onClick={() => {
              console.log('Delete node clicked');
              const nodeToDelete = nodes.find(n => n.id === menu.nodeId)
              if (nodeToDelete) {
                onNodesDelete([nodeToDelete])
              }
              onCloseContextMenu()
            }}
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Delete
          </button>
        </div>
      )}

      {menu && menu.id === 'pane-context' && (
        <div
          className="fixed z-[9999] bg-white border border-gray-200 rounded-md shadow-lg py-1 min-w-[160px]"
          style={{ top: menu.top, left: menu.left }}
        >
          {(() => { console.log('Rendering pane context menu:', menu); return null; })()}
          <button
            className="w-full text-left px-3 py-2 hover:bg-gray-100 flex items-center"
            onClick={() => {
              console.log('Add node clicked');
              onAddNode()
              onCloseContextMenu()
            }}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Node
          </button>
        </div>
      )}
    </div>
  );
}

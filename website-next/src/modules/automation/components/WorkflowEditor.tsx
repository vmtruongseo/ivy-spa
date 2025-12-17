'use client'

import React, { useCallback, useEffect, useRef } from 'react'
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
  Node,
  Edge
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { Button } from '@/components/ui/button'
import { Sparkles, LayoutTemplate, Play, Loader2, Copy, Trash2, Plus } from 'lucide-react'
import { toast } from 'sonner'
import ActionNode from './nodes/ActionNode'
import TriggerNode from './nodes/TriggerNode'
import ConfigPanel from './ConfigPanel'
import AIWorkflowGenerator from './AIWorkflowGenerator'
import TemplateStoreModal from './TemplateStoreModal'
import ExecutionResultsModal from './ExecutionResultsModal'
import NodeSelector from './nodes/NodeSelector'

const initialNodesDefault = [
  { id: '1', position: { x: 0, y: 0 }, data: { label: 'Start Trigger', type: 'event' }, type: 'trigger' },
]

const nodeTypes = {
  action: ActionNode,
  trigger: TriggerNode,
}

interface WorkflowEditorProps {
    initialNodes?: Node[];
    initialEdges?: Edge[];
    onChange?: (data: { nodes: Node[], edges: Edge[] }) => void;
    workflowId?: string; // Add workflowId for execution
}

export default function WorkflowEditor({ initialNodes = initialNodesDefault, initialEdges = [], onChange, workflowId }: WorkflowEditorProps) {
  console.log('WorkflowEditor initialized with:', { initialNodes, initialEdges, nodeTypes, workflowId });
  
  // Initialize state
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)
  const [selectedNodeId, setSelectedNodeId] = React.useState<string | null>(null)
  
  const [isAIModalOpen, setIsAIModalOpen] = React.useState(false)
  const [isTemplateModalOpen, setIsTemplateModalOpen] = React.useState(false)
  const [isTestRunning, setIsTestRunning] = React.useState(false)
  const [isExecutionResultsOpen, setIsExecutionResultsOpen] = React.useState(false)
  const [executionResult, setExecutionResult] = React.useState<any>(null)
  const [animatedEdges, setAnimatedEdges] = React.useState<Set<string>>(new Set())
  const [menu, setMenu] = React.useState<any>(null)
  const [isNodeSelectorOpen, setIsNodeSelectorOpen] = React.useState(false)
  
  // Debounce ref to prevent too many updates
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)

  // Sync changes back
  useEffect(() => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
      
      timeoutRef.current = setTimeout(() => {
          onChange?.({ nodes, edges })
      }, 500) // 500ms debounce

      return () => {
          if (timeoutRef.current) clearTimeout(timeoutRef.current)
      }
  }, [nodes, edges, onChange])

  // Ensure all nodes have the onAddNode callback
  useEffect(() => {
    setNodes(currentNodes => 
      currentNodes.map(node => ({
        ...node,
        data: {
          ...node.data,
          onAddNode: () => setIsNodeSelectorOpen(true)
        }
      }))
    )
  }, [setIsNodeSelectorOpen])

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges],
  )

  const onAddNode = (nodeType: any) => {
      const id = Math.random().toString(36).substr(2, 9)
      const newNode = {
          id,
          position: { x: Math.random() * 400 + 100, y: Math.random() * 400 + 100 },
          data: {
              label: nodeType.name,
              action: nodeType.action,
              params: { ...nodeType.defaultParams },
              onAddNode: () => setIsNodeSelectorOpen(true)
          },
          type: 'action',
      }
      setNodes((nds) => nds.concat(newNode))
  }

  const onSelectNode = (nodeType: 'trigger' | 'action', nodeData: any) => {
    console.log('onSelectNode called:', { nodeType, nodeData });
    const id = Math.random().toString(36).substr(2, 9)
    const newNode = {
      id,
      position: { x: Math.random() * 400 + 100, y: Math.random() * 400 + 100 },
      data: {
        ...nodeData,
        onAddNode: () => setIsNodeSelectorOpen(true)
      },
      type: nodeType,
    }
    console.log('Creating new node:', newNode);
    setNodes((nds) => nds.concat(newNode))
  }

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault()

      const reactFlowBounds = event.currentTarget.getBoundingClientRect()
      const data = event.dataTransfer.getData('application/reactflow')

      if (data) {
        try {
          const nodeType = JSON.parse(data)
          const position = {
            x: event.clientX - reactFlowBounds.left,
            y: event.clientY - reactFlowBounds.top,
          }

          const id = Math.random().toString(36).substr(2, 9)
          const newNode = {
            id,
            position,
            data: {
              label: nodeType.name,
              description: nodeType.description,
              type: nodeType.id,
              category: nodeType.category,
              action: nodeType.action,
              params: { ...nodeType.defaultParams },
              onAddNode: () => setIsNodeSelectorOpen(true)
            },
            type: 'action',
          }

          setNodes((nds) => nds.concat(newNode))
        } catch (error) {
          console.error('Error parsing dropped node data:', error)
        }
      }
    },
    [setNodes]
  )

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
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

  const onCloseContextMenu = useCallback(() => {
    setMenu(null)
  }, [])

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
      data: { 
        ...nodeToDuplicate.data,
        onAddNode: () => setIsNodeSelectorOpen(true)
      } // Deep copy data
    }

    setNodes((nds) => [...nds, duplicatedNode])
  }, [selectedNodeId, nodes, setNodes])

  const onNodesDelete = useCallback((nodesToDelete: Node[]) => {
    setNodes((nds) => nds.filter((node) => !nodesToDelete.some((n) => n.id === node.id)))
    setEdges((eds) => eds.filter((edge) => 
      !nodesToDelete.some((node) => edge.source === node.id || edge.target === node.id)
    ))
    if (selectedNodeId && nodesToDelete.some((n) => n.id === selectedNodeId)) {
      setSelectedNodeId(null)
    }
  }, [selectedNodeId, setNodes, setEdges])

  const handleImportWorkflow = (newNodes: any[], newEdges: any[]) => {
    setNodes(newNodes)
    setEdges(newEdges)
  }

  const handleTestRun = async () => {
    if (nodes.length <= 1) {
      toast.error('Please add some nodes to test the workflow')
      return
    }

    setIsTestRunning(true)
    setAnimatedEdges(new Set())

    try {
      // Create mock execution data for testing
      const mockExecutionId = `test-${Date.now()}`
      const startTime = new Date().toISOString()

      // Simulate processing steps based on nodes
      const processingSteps = nodes
        .filter(node => node.type === 'action')
        .map((node, index) => ({
          step: node.data?.label || `Step ${index + 1}`,
          timestamp: new Date(Date.now() + index * 1000).toISOString(),
          input: {
            trigger: {
              type: 'test',
              payload: { id: 'test-booking-123', customer: { name: 'Test Customer' } }
            }
          },
          output: {
            success: true,
            message: `Step ${index + 1} completed successfully`,
            data: { processed: true }
          },
          duration: Math.random() * 500 + 200 // Random duration 200-700ms
        }))

      // Simulate animation
      const executionOrder = edges.map(edge => edge.id)
      let delay = 0

      for (const edgeId of executionOrder) {
        setTimeout(() => {
          setAnimatedEdges(prev => new Set([...prev, edgeId]))
        }, delay)
        delay += 800
      }

      // Create mock result with debug information
      const mockResult = {
        executionId: mockExecutionId,
        status: 'completed' as const,
        startedAt: startTime,
        completedAt: new Date(Date.now() + delay).toISOString(),
        result: {
          success: true,
          message: 'Workflow executed successfully',
          steps: processingSteps.length,
          totalDuration: processingSteps.reduce((sum, step) => sum + step.duration, 0)
        },
        logs: [
          {
            timestamp: startTime,
            message: 'Workflow execution started',
            level: 'info' as const
          },
          ...processingSteps.map((step, index) => ({
            timestamp: step.timestamp,
            stepId: `step-${index + 1}`,
            message: `Executing: ${step.step}`,
            level: 'info' as const,
            details: step.input
          })),
          {
            timestamp: new Date(Date.now() + delay).toISOString(),
            message: 'Workflow execution completed',
            level: 'info' as const
          }
        ],
        debug: {
          input: {
            trigger: {
              type: 'test',
              payload: {
                id: 'test-booking-123',
                customer: { name: 'Test Customer', phone: '+84987654321' },
                service: { name: 'Facial Treatment', duration: 60 },
                startTime: '2025-12-17T10:00:00Z',
                total: 890000
              }
            },
            testMode: true
          },
          processing: processingSteps,
          output: {
            finalResult: {
              success: true,
              notifications: ['Email sent', 'SMS sent'],
              bookingUpdated: true
            }
          },
          outcome: {
            success: true,
            message: 'All workflow steps completed successfully',
            data: {
              executionTime: processingSteps.reduce((sum, step) => sum + step.duration, 0),
              stepsExecuted: processingSteps.length,
              resourcesUsed: ['email-service', 'sms-service', 'database']
            }
          }
        }
      }

      // Show results after animation
      setTimeout(() => {
        setIsTestRunning(false)
        setAnimatedEdges(new Set())

        toast.success(`Test run completed! Execution ID: ${mockExecutionId}`)
        setExecutionResult(mockResult)
        setIsExecutionResultsOpen(true)
        console.log('Mock execution result:', mockResult)

      }, delay + 1000)

    } catch (error) {
      console.error('Test run error:', error)
      setIsTestRunning(false)
      setAnimatedEdges(new Set())
      toast.error(`Test run failed: ${(error as Error).message}`)
    }
  }

  const onNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    setSelectedNodeId(node.id)
  }, [])

  const onPaneClick = useCallback(() => {
    setSelectedNodeId(null)
  }, [])

  const onNodeUpdate = useCallback((nodeId: string, newData: any) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === nodeId) {
          return { ...node, data: { ...newData, onAddNode: () => setIsNodeSelectorOpen(true) } }
        }
        return node
      })
    )
  }, [setNodes])

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) || null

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
            edges={edges.map(edge => ({
              ...edge,
              animated: animatedEdges.has(edge.id),
              style: animatedEdges.has(edge.id) ? {
                stroke: '#0ABAB5',
                strokeWidth: 3,
                filter: 'drop-shadow(0 0 8px rgba(10, 186, 181, 0.6))'
              } : undefined
            }))}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            onPaneClick={onPaneClick}
            onNodeContextMenu={onNodeContextMenu}
            onPaneContextMenu={onPaneContextMenu}
            onDrop={onDrop}
            onDragOver={onDragOver}
            nodeTypes={nodeTypes}
            fitView
            className="bg-gray-50"
        >
            <Controls />
            <MiniMap />
            <Background variant={BackgroundVariant.Dots} gap={12} size={1} />
            
            <Panel position="top-right" className="flex gap-2 mt-12">
                <Button
                  size="sm"
                  onClick={handleTestRun}
                  disabled={isTestRunning}
                  className="bg-green-600 hover:bg-green-700"
                >
                  {isTestRunning ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Play className="w-4 h-4 mr-2" />
                  )}
                  {isTestRunning ? 'Running...' : 'Test Run'}
                </Button>
                <Button 
                  size="sm" 
                  onClick={() => setIsNodeSelectorOpen(true)}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Node
                </Button>
            </Panel>
        </ReactFlow>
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

      <ExecutionResultsModal
        isOpen={isExecutionResultsOpen}
        onClose={() => setIsExecutionResultsOpen(false)}
        execution={executionResult}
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
              setIsNodeSelectorOpen(true)
              onCloseContextMenu()
            }}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Node
          </button>
        </div>
      )}

      <NodeSelector
        isOpen={isNodeSelectorOpen}
        onClose={() => setIsNodeSelectorOpen(false)}
        onSelectNode={onSelectNode}
      />
    </div>
  )
}

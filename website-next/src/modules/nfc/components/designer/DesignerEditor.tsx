'use client'

import React, { useState, useEffect, useRef } from 'react'
import dynamic from 'next/dynamic'
import { NFCTemplate } from '../../types'
import { CanvasElement, CanvasPage } from '../../types/designer'
import { Button } from '@/components/ui/button'
import { updateTemplate } from '../../actions/templateActions'
import { toast } from 'sonner'
import { useDesigner } from '../../hooks/useDesigner'
import { Toolbar } from './Toolbar'
import { PropertiesPanel } from './PropertiesPanel'
import { exportCanvas } from '../../services/ExportService'
import { CanvasRendererRef } from './CanvasRenderer'
import { Download, Eye } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { DualPreview } from './DualPreview'
import { TemplateBrowser } from './TemplateBrowser'

const CanvasRenderer = dynamic(() => import('./CanvasRenderer'), {
  ssr: false,
  loading: () => <div className="animate-pulse bg-gray-200 w-full h-full rounded-lg" />
})

interface DesignerEditorProps {
  initialTemplate: NFCTemplate
}

export const DesignerEditor: React.FC<DesignerEditorProps> = ({ initialTemplate }) => {
  const canvasRef = useRef<CanvasRendererRef>(null)
  // Initialize designer state from template
  const initialPages: CanvasPage[] = [
      {
          id: 'front-page',
          name: 'Front',
          elements: (initialTemplate.elements as any)?.front || (Array.isArray(initialTemplate.elements) ? initialTemplate.elements : []) as CanvasElement[],
          backgroundColor: '#ffffff',
          backgroundImage: initialTemplate.backgroundImage
      },
      {
          id: 'back-page',
          name: 'Back',
          elements: (initialTemplate.elements as any)?.back || [],
          backgroundColor: '#ffffff'
      }
  ]

  const { state, activePage, actions } = useDesigner({ pages: initialPages })
  
  // Update canvas dimensions if initialTemplate has them
  useEffect(() => {
      if (initialTemplate.dimensions) {
          // We need to ensure the canvas renderer respects these dimensions
          // Currently useDesigner doesn't manage dimensions, they are passed to CanvasRenderer
          // But we need to store them somewhere if we want to change them dynamically
      }
  }, [initialTemplate])

  const [isSaving, setIsSaving] = useState(false)
  const [isPreviewOpen, setIsPreviewOpen] = useState(false)

  const handleSave = async () => {
    setIsSaving(true)
    try {
      const frontElements = state.pages.find(p => p.name === 'Front')?.elements || []
      const backElements = state.pages.find(p => p.name === 'Back')?.elements || []

      await updateTemplate(initialTemplate.id, {
        elements: {
            front: frontElements,
            back: backElements
        },
        name: initialTemplate.name
      })
      toast.success('Template saved successfully')
    } catch (error) {
      toast.error('Failed to save template')
      console.error(error)
    } finally {
      setIsSaving(false)
    }
  }

  // State for canvas dimensions
  const [canvasSize, setCanvasSize] = useState({
      width: initialTemplate.dimensions?.width || 1016,
      height: initialTemplate.dimensions?.height || 648
  })

  // Update canvas dimensions if initialTemplate changes
  useEffect(() => {
      if (initialTemplate.dimensions) {
          setCanvasSize({
              width: initialTemplate.dimensions.width,
              height: initialTemplate.dimensions.height
          })
      }
  }, [initialTemplate])

  const handleTemplateSelect = (template: any) => {
      // Handle both full template object and just elements array (legacy)
      const elements = template.elements || template;
      
      if (Array.isArray(elements)) {
          actions.setPageElements('front-page', elements)
      } else {
          if (elements.front) actions.setPageElements('front-page', elements.front)
          if (elements.back) actions.setPageElements('back-page', elements.back)
      }
      
      // Update canvas dimensions if template has them
      if (template.width && template.height) {
          setCanvasSize({
              width: template.width,
              height: template.height
          })
      }
      
      toast.success('Template applied')
  }

  const handleExport = async (format: 'png' | 'jpeg' | 'pdf') => {
      const stage = canvasRef.current?.getStage()
      if (!stage) {
          toast.error('Canvas not ready')
          return
      }
      
      // Deselect before export to hide transformer
      actions.clearSelection()
      
      // Wait for render
      setTimeout(async () => {
          try {
              await exportCanvas(stage, {
                  format,
                  fileName: `${initialTemplate.name}.${format}`
              })
              toast.success('Export started')
          } catch (error) {
              console.error(error)
              toast.error('Export failed')
          }
      }, 100)
  }

  // Keyboard shortcuts
  useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
          if (e.key === 'Delete' || e.key === 'Backspace') {
              if (state.selectedIds.length > 0) {
                  actions.removeElements(state.selectedIds)
              }
          }
          if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
              if (e.shiftKey) {
                  actions.redo()
              } else {
                  actions.undo()
              }
          }
      }
      window.addEventListener('keydown', handleKeyDown)
      return () => window.removeEventListener('keydown', handleKeyDown)
  }, [state.selectedIds, actions])

  const selectedElements = activePage.elements.filter(el => state.selectedIds.includes(el.id))

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Left Sidebar - Templates */}
      <TemplateBrowser onSelect={handleTemplateSelect} />

      {/* Toolbar */}
      <Toolbar 
        onAddElement={actions.addElement}
        onUndo={actions.undo}
        onRedo={actions.redo}
        canUndo={state.historyIndex > 0}
        canRedo={state.historyIndex < state.history.length - 1}
      />

      {/* Center - Canvas */}
      <div className="flex-1 flex flex-col relative">
        <div className="h-14 border-b bg-white flex items-center justify-between px-4 z-10">
            <div className="flex items-center gap-4">
                <h1 className="font-semibold">{initialTemplate.name}</h1>
                <div className="text-xs text-gray-500">
                    {canvasSize.width} x {canvasSize.height} px
                </div>
                <div className="flex bg-gray-100 rounded p-1">
                    {state.pages.map(page => (
                        <button
                            key={page.id}
                            className={`px-3 py-1 text-sm rounded ${state.activePageId === page.id ? 'bg-white shadow text-black' : 'text-gray-500'}`}
                            onClick={() => actions.setActivePage(page.id)}
                        >
                            {page.name}
                        </button>
                    ))}
                </div>
            </div>
            <div className="flex items-center gap-2">
                <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
                    <DialogTrigger asChild>
                        <Button variant="outline" size="icon" title="Preview">
                            <Eye className="h-4 w-4" />
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-4xl w-full">
                        <DialogHeader>
                            <DialogTitle>Card Preview</DialogTitle>
                        </DialogHeader>
                        <div className="flex justify-center py-8">
                            <DualPreview 
                                frontPage={state.pages[0]}
                                backPage={state.pages[1] || { id: 'back', name: 'Back', elements: [], backgroundColor: '#fff' }}
                                width={canvasSize.width}
                                height={canvasSize.height}
                                scale={0.6}
                            />
                        </div>
                    </DialogContent>
                </Dialog>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="icon">
                            <Download className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                        <DropdownMenuItem onClick={() => handleExport('png')}>Export as PNG</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleExport('jpeg')}>Export as JPEG</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleExport('pdf')}>Export as PDF</DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
                <Button onClick={handleSave} disabled={isSaving}>
                    {isSaving ? 'Saving...' : 'Save Changes'}
                </Button>
            </div>
        </div>
        
        <div className="flex-1 overflow-auto bg-gray-100 flex items-center justify-center p-8" onClick={() => actions.clearSelection()}>
            <div className="shadow-2xl" onClick={(e) => e.stopPropagation()}>
                <CanvasRenderer
                    ref={canvasRef}
                    elements={activePage.elements}
                    selectedIds={state.selectedIds}
                    width={canvasSize.width}
                    height={canvasSize.height}
                    scale={state.scale}
                    onSelect={actions.selectElement}
                    onChange={(id, attrs) => actions.updateElements([id], attrs)}
                    backgroundImage={activePage.backgroundImage}
                    backgroundColor={activePage.backgroundColor}
                />
            </div>
        </div>
      </div>

      {/* Right Sidebar - Properties */}
      <PropertiesPanel 
        selectedElements={selectedElements}
        onUpdate={(ids, updates) => actions.updateElements(ids, updates)}
        onDelete={actions.removeElements}
        onDuplicate={() => {
            if (selectedElements.length > 0) {
                const el = selectedElements[0]
                actions.addElement({
                    ...el,
                    id: crypto.randomUUID(),
                    x: el.x + 20,
                    y: el.y + 20
                })
            }
        }}
        onAlign={actions.alignElements}
        onLayer={(action) => {
            if (action === 'front') actions.bringToFront()
            else actions.sendToBack()
        }}
      />
    </div>
  )
}


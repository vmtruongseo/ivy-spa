import React from 'react'
import { Button } from '@/components/ui/button'
import { Type, Image as ImageIcon, Square, QrCode, Layers, Undo, Redo, Copy, Trash2, Database } from 'lucide-react'
import { CanvasElement } from '../../types/designer'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

interface ToolbarProps {
  onAddElement: (element: Partial<CanvasElement>) => void
  onUndo: () => void
  onRedo: () => void
  canUndo: boolean
  canRedo: boolean
}

export const Toolbar: React.FC<ToolbarProps> = ({ onAddElement, onUndo, onRedo, canUndo, canRedo }) => {
  const addDynamicField = (field: string, label: string) => {
      onAddElement({
          type: 'text',
          text: `{${label}}`,
          width: 200,
          height: 30,
          isDynamic: true,
          dataField: field,
          style: { fontSize: 18, fill: '#000000' }
      })
  }

  return (
    <TooltipProvider>
    <div className="w-16 bg-white border-r flex flex-col items-center py-4 gap-4 z-20 shadow-sm">
      <div className="flex flex-col gap-2">
        <Tooltip>
            <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={() => onAddElement({ type: 'text', text: 'New Text', width: 100, height: 30, style: { fontSize: 20, fill: '#000000' } })}>
                <Type className="h-5 w-5" />
                </Button>
            </TooltipTrigger>
            <TooltipContent side="right">Add Text</TooltipContent>
        </Tooltip>

        <Tooltip>
            <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={() => onAddElement({ type: 'image', src: 'https://placehold.co/100x100', width: 100, height: 100, style: {} })}>
                <ImageIcon className="h-5 w-5" />
                </Button>
            </TooltipTrigger>
            <TooltipContent side="right">Add Image</TooltipContent>
        </Tooltip>

        <Tooltip>
            <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={() => onAddElement({ type: 'shape', shapeType: 'rectangle', width: 100, height: 100, style: { fill: '#cccccc' } })}>
                <Square className="h-5 w-5" />
                </Button>
            </TooltipTrigger>
            <TooltipContent side="right">Add Shape</TooltipContent>
        </Tooltip>

        <Tooltip>
            <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={() => onAddElement({ type: 'qr', width: 100, height: 100, style: {} })}>
                <QrCode className="h-5 w-5" />
                </Button>
            </TooltipTrigger>
            <TooltipContent side="right">Add QR Code</TooltipContent>
        </Tooltip>

        <Tooltip>
            <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={() => addDynamicField('customerName', 'Customer Name')}>
                <Database className="h-5 w-5" />
                </Button>
            </TooltipTrigger>
            <TooltipContent side="right">Add Dynamic Field</TooltipContent>
        </Tooltip>
      </div>
      
      <div className="h-px w-8 bg-gray-200" />

      <div className="flex flex-col gap-2">
        <Button variant="ghost" size="icon" onClick={onUndo} disabled={!canUndo}>
          <Undo className="h-5 w-5" />
        </Button>
        <Button variant="ghost" size="icon" onClick={onRedo} disabled={!canRedo}>
          <Redo className="h-5 w-5" />
        </Button>
      </div>
    </div>
    </TooltipProvider>
  )
}


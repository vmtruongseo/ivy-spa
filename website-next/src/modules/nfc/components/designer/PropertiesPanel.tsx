import React from 'react'
import { CanvasElement } from '../../types/designer'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { 
  Trash2, Copy, 
  AlignLeft, AlignCenter, AlignRight, 
  AlignVerticalJustifyCenter, AlignVerticalJustifyStart, AlignVerticalJustifyEnd,
  ArrowUpToLine, ArrowDownToLine
} from 'lucide-react'
import { StylePanel } from './panels/StylePanel'
import { TypographyPanel } from './panels/TypographyPanel'
import { AdvancedStylePanel } from './panels/AdvancedStylePanel'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

interface PropertiesPanelProps {
  selectedElements: CanvasElement[]
  onUpdate: (ids: string[], updates: Partial<CanvasElement>) => void
  onDelete: (ids: string[]) => void
  onDuplicate: () => void
  onAlign: (type: 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom') => void
  onLayer: (action: 'front' | 'back') => void
}

export const PropertiesPanel: React.FC<PropertiesPanelProps> = ({ 
  selectedElements, 
  onUpdate, 
  onDelete, 
  onDuplicate,
  onAlign,
  onLayer
}) => {
  if (selectedElements.length === 0) {
    return (
      <div className="w-64 bg-white border-l p-4 text-center text-gray-500">
        Select an element to edit properties
      </div>
    )
  }

  const element = selectedElements[0] // For now, just edit the first one if multiple
  const isMulti = selectedElements.length > 1

  const handleUpdate = (updates: Partial<CanvasElement>) => {
    onUpdate(selectedElements.map(e => e.id), updates)
  }

  return (
    <div className="w-80 bg-white border-l flex flex-col h-full">
      <div className="p-4 border-b flex items-center justify-between bg-gray-50">
        <h3 className="font-semibold text-sm">Properties</h3>
        <div className="flex gap-1">
            <Button variant="ghost" size="icon" onClick={onDuplicate} title="Duplicate" className="h-8 w-8">
                <Copy className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => onDelete(selectedElements.map(e => e.id))} title="Delete" className="h-8 w-8">
                <Trash2 className="h-4 w-4 text-red-500" />
            </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Alignment Tools (Multi-select only) */}
        {isMulti && (
            <div className="space-y-2">
            <h4 className="text-xs font-semibold text-gray-500 uppercase">Alignment</h4>
            <div className="flex gap-1 flex-wrap">
                <Button variant="outline" size="icon" onClick={() => onAlign('left')} title="Align Left" className="h-8 w-8">
                <AlignLeft className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon" onClick={() => onAlign('center')} title="Align Center" className="h-8 w-8">
                <AlignCenter className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon" onClick={() => onAlign('right')} title="Align Right" className="h-8 w-8">
                <AlignRight className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon" onClick={() => onAlign('top')} title="Align Top" className="h-8 w-8">
                <AlignVerticalJustifyStart className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon" onClick={() => onAlign('middle')} title="Align Middle" className="h-8 w-8">
                <AlignVerticalJustifyCenter className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon" onClick={() => onAlign('bottom')} title="Align Bottom" className="h-8 w-8">
                <AlignVerticalJustifyEnd className="h-4 w-4" />
                </Button>
            </div>
            </div>
        )}

        {/* Layer Tools */}
        <div className="space-y-2">
            <h4 className="text-xs font-semibold text-gray-500 uppercase">Layer Order</h4>
            <div className="flex gap-2">
            <Button variant="outline" size="sm" className="flex-1 h-8 text-xs" onClick={() => onLayer('front')}>
                <ArrowUpToLine className="h-3 w-3 mr-2" />
                Front
            </Button>
            <Button variant="outline" size="sm" className="flex-1 h-8 text-xs" onClick={() => onLayer('back')}>
                <ArrowDownToLine className="h-3 w-3 mr-2" />
                Back
            </Button>
            </div>
        </div>

        <Tabs defaultValue="style" className="w-full">
            <TabsList className="w-full grid grid-cols-3">
                <TabsTrigger value="style">Style</TabsTrigger>
                <TabsTrigger value="text" disabled={element.type !== 'text'}>Text</TabsTrigger>
                <TabsTrigger value="advanced">Effects</TabsTrigger>
            </TabsList>
            
            <TabsContent value="style" className="mt-4 space-y-4">
                <div className="space-y-2">
                    <Label className="text-xs font-semibold text-gray-500">Position & Size</Label>
                    <div className="grid grid-cols-2 gap-2">
                        <div>
                            <Label className="text-xs">X</Label>
                            <Input 
                                type="number" 
                                value={Math.round(element.x)} 
                                onChange={(e) => handleUpdate({ x: Number(e.target.value) })}
                                className="h-7 text-xs"
                            />
                        </div>
                        <div>
                            <Label className="text-xs">Y</Label>
                            <Input 
                                type="number" 
                                value={Math.round(element.y)} 
                                onChange={(e) => handleUpdate({ y: Number(e.target.value) })}
                                className="h-7 text-xs"
                            />
                        </div>
                        <div>
                            <Label className="text-xs">Width</Label>
                            <Input 
                                type="number" 
                                value={Math.round(element.width)} 
                                onChange={(e) => handleUpdate({ width: Number(e.target.value) })}
                                className="h-7 text-xs"
                            />
                        </div>
                        <div>
                            <Label className="text-xs">Height</Label>
                            <Input 
                                type="number" 
                                value={Math.round(element.height)} 
                                onChange={(e) => handleUpdate({ height: Number(e.target.value) })}
                                className="h-7 text-xs"
                            />
                        </div>
                        <div>
                            <Label className="text-xs">Rotation</Label>
                            <Input 
                                type="number" 
                                value={Math.round(element.rotation || 0)} 
                                onChange={(e) => handleUpdate({ rotation: Number(e.target.value) })}
                                className="h-7 text-xs"
                            />
                        </div>
                    </div>
                </div>

                <StylePanel element={element} onUpdate={handleUpdate} />
            </TabsContent>
            
            <TabsContent value="text" className="mt-4">
                <TypographyPanel element={element} onUpdate={handleUpdate} />
            </TabsContent>
            
            <TabsContent value="advanced" className="mt-4">
                <AdvancedStylePanel element={element} onUpdate={handleUpdate} />
            </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}


import React from 'react'
import { CanvasElement } from '../../../types/designer'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

interface StylePanelProps {
    element: CanvasElement
    onUpdate: (updates: Partial<CanvasElement>) => void
}

export const StylePanel: React.FC<StylePanelProps> = ({ element, onUpdate }) => {
    const handleStyleChange = (key: string, value: any) => {
        onUpdate({
            style: { ...element.style, [key]: value }
        })
    }

    return (
        <div className="space-y-4">
            {/* Fill & Stroke */}
            <div className="space-y-2">
                <Label className="text-xs font-semibold text-gray-500">Fill & Stroke</Label>
                <div className="grid grid-cols-2 gap-2">
                    <div>
                        <Label className="text-xs">Fill Color</Label>
                        <div className="flex gap-2 mt-1">
                            <Input 
                                type="color" 
                                value={element.style?.fill || '#000000'} 
                                onChange={(e) => handleStyleChange('fill', e.target.value)} 
                                className="w-8 h-8 p-0 border-0" 
                            />
                            <Input 
                                value={element.style?.fill || '#000000'} 
                                onChange={(e) => handleStyleChange('fill', e.target.value)} 
                                className="h-8 text-xs"
                            />
                        </div>
                    </div>
                    <div>
                        <Label className="text-xs">Stroke Color</Label>
                        <div className="flex gap-2 mt-1">
                            <Input 
                                type="color" 
                                value={element.style?.stroke || 'transparent'} 
                                onChange={(e) => handleStyleChange('stroke', e.target.value)} 
                                className="w-8 h-8 p-0 border-0" 
                            />
                            <Input 
                                value={element.style?.stroke || 'transparent'} 
                                onChange={(e) => handleStyleChange('stroke', e.target.value)} 
                                className="h-8 text-xs"
                            />
                        </div>
                    </div>
                </div>
                <div>
                    <Label className="text-xs">Stroke Width: {element.style?.strokeWidth || 0}px</Label>
                    <Slider 
                        value={[element.style?.strokeWidth || 0]} 
                        max={20} 
                        step={1} 
                        onValueChange={(v: number[]) => handleStyleChange('strokeWidth', v[0])} 
                        className="mt-2"
                    />
                </div>
            </div>

            {/* Opacity & Radius */}
            <div className="space-y-2">
                <Label className="text-xs font-semibold text-gray-500">Appearance</Label>
                <div>
                    <Label className="text-xs">Opacity: {Math.round((element.style?.opacity ?? 1) * 100)}%</Label>
                    <Slider 
                        value={[(element.style?.opacity ?? 1) * 100]} 
                        max={100} 
                        step={1} 
                        onValueChange={(v: number[]) => handleStyleChange('opacity', v[0] / 100)} 
                        className="mt-2"
                    />
                </div>
                <div>
                    <Label className="text-xs">Border Radius: {element.style?.borderRadius || 0}px</Label>
                    <Slider 
                        value={[element.style?.borderRadius || 0]} 
                        max={100} 
                        step={1} 
                        onValueChange={(v: number[]) => handleStyleChange('borderRadius', v[0])} 
                        className="mt-2"
                    />
                </div>
            </div>

            {/* Shadow */}
            <div className="space-y-2 border-t pt-2">
                <Label className="text-xs font-semibold text-gray-500">Shadow</Label>
                <div className="grid grid-cols-2 gap-2">
                    <div>
                        <Label className="text-xs">Color</Label>
                        <div className="flex gap-2 mt-1">
                            <Input 
                                type="color" 
                                value={element.style?.shadowColor || '#000000'} 
                                onChange={(e) => handleStyleChange('shadowColor', e.target.value)} 
                                className="w-8 h-8 p-0 border-0" 
                            />
                        </div>
                    </div>
                    <div>
                        <Label className="text-xs">Blur</Label>
                        <Input 
                            type="number" 
                            value={element.style?.shadowBlur || 0} 
                            onChange={(e) => handleStyleChange('shadowBlur', Number(e.target.value))}
                            className="h-8 text-xs mt-1"
                        />
                    </div>
                    <div>
                        <Label className="text-xs">Offset X</Label>
                        <Input 
                            type="number" 
                            value={element.style?.shadowOffsetX || 0} 
                            onChange={(e) => handleStyleChange('shadowOffsetX', Number(e.target.value))}
                            className="h-8 text-xs mt-1"
                        />
                    </div>
                    <div>
                        <Label className="text-xs">Offset Y</Label>
                        <Input 
                            type="number" 
                            value={element.style?.shadowOffsetY || 0} 
                            onChange={(e) => handleStyleChange('shadowOffsetY', Number(e.target.value))}
                            className="h-8 text-xs mt-1"
                        />
                    </div>
                </div>
            </div>
        </div>
    )
}


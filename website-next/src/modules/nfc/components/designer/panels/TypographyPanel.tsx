import React from 'react'
import { CanvasElement } from '../../../types/designer'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { AlignLeft, AlignCenter, AlignRight, AlignJustify, Bold, Italic, Underline } from 'lucide-react'

interface TypographyPanelProps {
    element: CanvasElement
    onUpdate: (updates: Partial<CanvasElement>) => void
}

const FONT_FAMILIES = [
    { name: 'Inter', value: 'Inter' },
    { name: 'Playfair Display', value: 'Playfair Display' },
    { name: 'Montserrat', value: 'Montserrat' },
    { name: 'Futura', value: 'Futura' },
    { name: 'Roboto', value: 'Roboto' },
    { name: 'Open Sans', value: 'Open Sans' },
    { name: 'Lato', value: 'Lato' },
]

export const TypographyPanel: React.FC<TypographyPanelProps> = ({ element, onUpdate }) => {
    if (element.type !== 'text') return null

    const handleStyleChange = (key: string, value: any) => {
        onUpdate({
            style: { ...element.style, [key]: value }
        })
    }

    const toggleStyle = (key: 'fontWeight' | 'fontStyle' | 'textDecoration', value: any, offValue: any) => {
        const current = element.style?.[key]
        handleStyleChange(key, current === value ? offValue : value)
    }

    return (
        <div className="space-y-4">
            <div className="space-y-2">
                <Label className="text-xs font-semibold text-gray-500">Content</Label>
                <Input 
                    value={element.text || ''} 
                    onChange={(e) => onUpdate({ text: e.target.value })} 
                />
            </div>

            <div className="space-y-2">
                <Label className="text-xs font-semibold text-gray-500">Font</Label>
                <Select 
                    value={element.style?.fontFamily || 'Inter'} 
                    onValueChange={(v) => handleStyleChange('fontFamily', v)}
                >
                    <SelectTrigger className="h-8">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {FONT_FAMILIES.map(f => (
                            <SelectItem key={f.value} value={f.value} style={{ fontFamily: f.value }}>
                                {f.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <div className="grid grid-cols-2 gap-2">
                <div>
                    <Label className="text-xs">Size</Label>
                    <Input 
                        type="number" 
                        value={element.style?.fontSize || 16} 
                        onChange={(e) => handleStyleChange('fontSize', Number(e.target.value))}
                        className="h-8"
                    />
                </div>
                <div>
                    <Label className="text-xs">Line Height</Label>
                    <Input 
                        type="number" 
                        step="0.1"
                        value={element.style?.lineHeight || 1.2} 
                        onChange={(e) => handleStyleChange('lineHeight', Number(e.target.value))}
                        className="h-8"
                    />
                </div>
            </div>

            <div className="flex gap-1 border rounded p-1 bg-gray-50">
                <Button 
                    variant={element.style?.fontWeight === 'bold' ? 'secondary' : 'ghost'} 
                    size="icon" 
                    className="h-8 w-8"
                    onClick={() => toggleStyle('fontWeight', 'bold', 'normal')}
                >
                    <Bold className="h-4 w-4" />
                </Button>
                <Button 
                    variant={element.style?.fontStyle === 'italic' ? 'secondary' : 'ghost'} 
                    size="icon" 
                    className="h-8 w-8"
                    onClick={() => toggleStyle('fontStyle', 'italic', 'normal')}
                >
                    <Italic className="h-4 w-4" />
                </Button>
                <Button 
                    variant={element.style?.textDecoration === 'underline' ? 'secondary' : 'ghost'} 
                    size="icon" 
                    className="h-8 w-8"
                    onClick={() => toggleStyle('textDecoration', 'underline', 'none')}
                >
                    <Underline className="h-4 w-4" />
                </Button>
            </div>

            <div className="flex gap-1 border rounded p-1 bg-gray-50">
                <Button 
                    variant={element.style?.textAlign === 'left' ? 'secondary' : 'ghost'} 
                    size="icon" 
                    className="h-8 w-8 flex-1"
                    onClick={() => handleStyleChange('textAlign', 'left')}
                >
                    <AlignLeft className="h-4 w-4" />
                </Button>
                <Button 
                    variant={element.style?.textAlign === 'center' ? 'secondary' : 'ghost'} 
                    size="icon" 
                    className="h-8 w-8 flex-1"
                    onClick={() => handleStyleChange('textAlign', 'center')}
                >
                    <AlignCenter className="h-4 w-4" />
                </Button>
                <Button 
                    variant={element.style?.textAlign === 'right' ? 'secondary' : 'ghost'} 
                    size="icon" 
                    className="h-8 w-8 flex-1"
                    onClick={() => handleStyleChange('textAlign', 'right')}
                >
                    <AlignRight className="h-4 w-4" />
                </Button>
                <Button 
                    variant={element.style?.textAlign === 'justify' ? 'secondary' : 'ghost'} 
                    size="icon" 
                    className="h-8 w-8 flex-1"
                    onClick={() => handleStyleChange('textAlign', 'justify')}
                >
                    <AlignJustify className="h-4 w-4" />
                </Button>
            </div>
            
            <div>
                <Label className="text-xs">Letter Spacing</Label>
                <Input 
                    type="number" 
                    step="0.5"
                    value={element.style?.letterSpacing || 0} 
                    onChange={(e) => handleStyleChange('letterSpacing', Number(e.target.value))}
                    className="h-8 mt-1"
                />
            </div>
        </div>
    )
}


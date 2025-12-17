import React, { useState, useEffect } from 'react'
import { CanvasElement, Gradient, GradientStop } from '../../../types/designer'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Palette, Droplets, Zap, BoxSelect, Wand2, Layers, Grid, Sparkles, Trash2, Plus } from 'lucide-react'
import { TEMPLATE_PRESETS } from '../../../data/templatePresets'

interface AdvancedStylePanelProps {
    element: CanvasElement
    onUpdate: (updates: Partial<CanvasElement>) => void
}

const GRADIENT_PRESETS = [
    { label: 'None', value: '' },
    { label: 'Blue Linear', value: 'linear-gradient(90deg, #2193b0, #6dd5ed)' },
    { label: 'Sunset', value: 'linear-gradient(90deg, #ee9ca7, #ffdde1)' },
    { label: 'Radial Pink', value: 'radial-gradient(circle, #ffafcc, #a2d2ff)' },
    { label: 'Preset: Modern Business', value: 'preset-modern-business' },
    { label: 'Preset: Neon Gaming', value: 'preset-neon-gaming' },
    { label: 'Custom', value: 'custom' }
]

const BLEND_MODES = [
    'normal', 'multiply', 'screen', 'overlay', 'darken', 'lighten', 'color-dodge', 'color-burn', 'hard-light', 'soft-light', 'difference', 'exclusion', 'hue', 'saturation', 'color', 'luminosity'
]

const FILTER_PRESETS = [
    { label: 'None', value: '' },
    { label: 'Blur', value: 'blur(8px)' },
    { label: 'Brightness', value: 'brightness(1.2)' },
    { label: 'Contrast', value: 'contrast(1.5)' },
    { label: 'Custom', value: 'custom' }
]

const PATTERN_PRESETS = [
    { label: 'None', value: '' },
    { label: 'Dots', value: 'dots' },
    { label: 'Grid', value: 'grid' },
    { label: 'Waves', value: 'waves' },
    { label: 'Custom', value: 'custom' }
]

export const AdvancedStylePanel: React.FC<AdvancedStylePanelProps> = ({ element, onUpdate }) => {
    const [showGradientInput, setShowGradientInput] = useState(false)
    const [activeGradientPreset, setActiveGradientPreset] = useState('')
    const [showFilterInput, setShowFilterInput] = useState(false)
    const [showPatternInput, setShowPatternInput] = useState(false)

    if (!element) return null
    const style = element.style || {}

    // Initialize gradient if needed
    useEffect(() => {
        if (typeof style.gradient === 'string' || style.gradient == null) {
            // We don't auto-update here to avoid infinite loops or unwanted changes
            // But we can provide a default object structure when editing
        }
    }, [style.gradient])

    const handleGradientPresetChange = (val: string) => {
        setActiveGradientPreset(val)
        if (val.startsWith('preset-')) {
            const presetId = val.replace('preset-', '')
            const preset = TEMPLATE_PRESETS.find(p => p.id === presetId)
            if (preset && preset.elements) {
                let firstElement;
                if (Array.isArray(preset.elements)) {
                    firstElement = preset.elements[0];
                } else if ('front' in preset.elements && Array.isArray(preset.elements.front)) {
                    firstElement = preset.elements.front[0];
                }

                if (firstElement?.style?.gradient) {
                    onUpdate({ style: { ...style, gradient: firstElement.style.gradient } })
                }
            }
            setShowGradientInput(true)
        } else if (val === 'custom') {
            setShowGradientInput(true)
            // If switching to custom and current is string, convert to object
            if (typeof style.gradient !== 'object') {
                 onUpdate({ 
                    style: { 
                        ...style, 
                        gradient: { 
                            type: 'linear', 
                            angle: 90, 
                            stops: [{ offset: 0, color: '#2193b0' }, { offset: 1, color: '#6dd5ed' }] 
                        } 
                    } 
                })
            }
        } else {
            setShowGradientInput(false)
            onUpdate({ style: { ...style, gradient: val } })
        }
    }

    const updateGradient = (updates: Partial<Gradient>) => {
        const currentGradient = (typeof style.gradient === 'object' && style.gradient !== null)
            ? style.gradient
            : { type: 'linear', angle: 90, stops: [{ offset: 0, color: '#2193b0' }, { offset: 1, color: '#6dd5ed' }] } as Gradient
        
        onUpdate({ style: { ...style, gradient: { ...currentGradient, ...updates } } })
    }

    const updateStop = (index: number, updates: Partial<GradientStop>) => {
        const currentGradient = (typeof style.gradient === 'object' && style.gradient !== null)
            ? style.gradient
            : { type: 'linear', angle: 90, stops: [{ offset: 0, color: '#2193b0' }, { offset: 1, color: '#6dd5ed' }] } as Gradient

        const newStops = [...currentGradient.stops]
        newStops[index] = { ...newStops[index], ...updates }
        updateGradient({ stops: newStops })
    }

    const addStop = () => {
        const currentGradient = (typeof style.gradient === 'object' && style.gradient !== null)
            ? style.gradient
            : { type: 'linear', angle: 90, stops: [{ offset: 0, color: '#2193b0' }, { offset: 1, color: '#6dd5ed' }] } as Gradient
            
        updateGradient({ stops: [...currentGradient.stops, { offset: 1, color: '#ffffff' }] })
    }

    const removeStop = (index: number) => {
        const currentGradient = (typeof style.gradient === 'object' && style.gradient !== null)
            ? style.gradient
            : { type: 'linear', angle: 90, stops: [{ offset: 0, color: '#2193b0' }, { offset: 1, color: '#6dd5ed' }] } as Gradient
            
        updateGradient({ stops: currentGradient.stops.filter((_, i) => i !== index) })
    }

    const isGradientObject = typeof style.gradient === 'object' && style.gradient !== null

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-2 pb-2 border-b">
                <Layers className="w-4 h-4" />
                <h3 className="font-semibold">Advanced Effects</h3>
            </div>

            {/* Gradient Section */}
            <div className="space-y-3">
                <Label className="flex items-center gap-2 text-xs font-semibold text-gray-500">
                    <Palette className="w-3 h-3" /> Gradient
                </Label>
                <div className="flex gap-2">
                    <Select 
                        value={GRADIENT_PRESETS.find(p => p.value === style.gradient) ? style.gradient as string : activeGradientPreset}
                        onValueChange={handleGradientPresetChange}
                    >
                        <SelectTrigger className="h-8 flex-1">
                            <SelectValue placeholder="Select gradient" />
                        </SelectTrigger>
                        <SelectContent>
                            {GRADIENT_PRESETS.map(opt => (
                                <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Button 
                        size="icon" 
                        variant="outline" 
                        className="h-8 w-8"
                        onClick={() => handleGradientPresetChange('linear-gradient(90deg, #00f2fe, #4facfe)')}
                        title="Auto Generate"
                    >
                        <Sparkles className="w-4 h-4" />
                    </Button>
                </div>

                {(showGradientInput || activeGradientPreset.startsWith('preset-') || isGradientObject) && (
                    <div className="p-3 bg-gray-50 rounded-md border space-y-3">
                        <Label className="text-xs font-semibold">Gradient Editor</Label>
                        
                        {isGradientObject ? (
                            <>
                                <div className="grid grid-cols-2 gap-2">
                                    <div>
                                        <Label className="text-xs">Type</Label>
                                        <Select 
                                            value={(style.gradient as Gradient).type || 'linear'} 
                                            onValueChange={(v) => updateGradient({ type: v as 'linear' | 'radial' })}
                                        >
                                            <SelectTrigger className="h-7 text-xs">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="linear">Linear</SelectItem>
                                                <SelectItem value="radial">Radial</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    {(style.gradient as Gradient).type === 'linear' && (
                                        <div>
                                            <Label className="text-xs">Angle</Label>
                                            <Input 
                                                type="number" 
                                                className="h-7 text-xs"
                                                value={(style.gradient as Gradient).angle || 0}
                                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateGradient({ angle: Number(e.target.value) })}
                                            />
                                        </div>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-xs">Stops</Label>
                                    {(style.gradient as Gradient).stops.map((stop, idx) => (
                                        <div key={idx} className="flex items-center gap-2">
                                            <Input 
                                                type="number" 
                                                min={0} max={1} step={0.01}
                                                className="w-16 h-7 text-xs"
                                                value={stop.offset}
                                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateStop(idx, { offset: parseFloat(e.target.value) })}
                                            />
                                            <div className="flex-1 h-7 flex items-center border rounded px-1 bg-white">
                                                <input 
                                                    type="color" 
                                                    className="w-full h-5 border-none p-0 cursor-pointer"
                                                    value={stop.color}
                                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateStop(idx, { color: e.target.value })}
                                                />
                                            </div>
                                            <Button 
                                                size="icon" 
                                                variant="ghost" 
                                                className="h-7 w-7 text-red-500 hover:text-red-700"
                                                onClick={() => removeStop(idx)}
                                            >
                                                <Trash2 className="w-3 h-3" />
                                            </Button>
                                        </div>
                                    ))}
                                    <Button 
                                        variant="outline" 
                                        size="sm" 
                                        className="w-full h-7 text-xs"
                                        onClick={addStop}
                                    >
                                        <Plus className="w-3 h-3 mr-1" /> Add Stop
                                    </Button>
                                </div>
                            </>
                        ) : (
                            <Input 
                                value={style.gradient as string || ''} 
                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => onUpdate({ style: { ...style, gradient: e.target.value } })}
                                placeholder="linear-gradient(...)"
                                className="h-8 text-xs"
                            />
                        )}
                    </div>
                )}
            </div>

            {/* Mesh Gradient */}
            <div className="space-y-2">
                <Label className="flex items-center gap-2 text-xs font-semibold text-gray-500">
                    <Grid className="w-3 h-3" /> Mesh Gradient
                </Label>
                <Input 
                    value={style.meshGradient as string || ''} 
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => onUpdate({ style: { ...style, meshGradient: e.target.value } })}
                    placeholder="SVG mesh, url(...)"
                    className="h-8"
                />
            </div>

            {/* Glassmorphism */}
            <div className="space-y-2">
                <Label className="flex items-center gap-2 text-xs font-semibold text-gray-500">
                    <Droplets className="w-3 h-3" /> Glassmorphism
                </Label>
                <Input 
                    value={style.glassmorphism as string || ''} 
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => onUpdate({ style: { ...style, glassmorphism: e.target.value } })}
                    placeholder="blur(8px) opacity(0.6)"
                    className="h-8"
                />
            </div>

            {/* Neon/Glow */}
            <div className="space-y-2">
                <Label className="flex items-center gap-2 text-xs font-semibold text-gray-500">
                    <Zap className="w-3 h-3" /> Neon/Glow
                </Label>
                <Input 
                    value={style.neonGlow as string || ''} 
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => onUpdate({ style: { ...style, neonGlow: e.target.value } })}
                    placeholder="0 0 8px #0ff, ..."
                    className="h-8"
                />
            </div>

            {/* Border Gradient */}
            <div className="space-y-2">
                <Label className="flex items-center gap-2 text-xs font-semibold text-gray-500">
                    <BoxSelect className="w-3 h-3" /> Border Gradient
                </Label>
                <Input 
                    value={style.borderGradient as string || ''} 
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => onUpdate({ style: { ...style, borderGradient: e.target.value } })}
                    placeholder="linear-gradient(...)"
                    className="h-8"
                />
            </div>

            {/* Filter */}
            <div className="space-y-2">
                <Label className="flex items-center gap-2 text-xs font-semibold text-gray-500">
                    <Wand2 className="w-3 h-3" /> Filter
                </Label>
                <div className="flex gap-2">
                    <Select 
                        value={FILTER_PRESETS.find(p => p.value === style.filter) ? style.filter : 'custom'}
                        onValueChange={(v) => {
                            if (v === 'custom') setShowFilterInput(true)
                            else {
                                setShowFilterInput(false)
                                onUpdate({ style: { ...style, filter: v } })
                            }
                        }}
                    >
                        <SelectTrigger className="h-8 flex-1">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {FILTER_PRESETS.map(opt => (
                                <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Button 
                        size="icon" 
                        variant="outline" 
                        className="h-8 w-8"
                        onClick={() => onUpdate({ style: { ...style, filter: 'blur(4px) brightness(1.2)' } })}
                    >
                        <Sparkles className="w-4 h-4" />
                    </Button>
                </div>
                {showFilterInput && (
                    <Input 
                        value={style.filter || ''} 
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => onUpdate({ style: { ...style, filter: e.target.value } })}
                        placeholder="blur(4px) brightness(1.2)"
                        className="h-8 mt-1"
                    />
                )}
            </div>

            {/* Blend Mode */}
            <div className="space-y-2">
                <Label className="flex items-center gap-2 text-xs font-semibold text-gray-500">
                    <Layers className="w-3 h-3" /> Blend Mode
                </Label>
                <Select 
                    value={style.blendMode || 'normal'} 
                    onValueChange={(v) => onUpdate({ style: { ...style, blendMode: v } })}
                >
                    <SelectTrigger className="h-8">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="normal">Normal</SelectItem>
                        {BLEND_MODES.filter(m => m !== 'normal').map(mode => (
                            <SelectItem key={mode} value={mode}>{mode}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {/* Overlay Pattern */}
            <div className="space-y-2">
                <Label className="flex items-center gap-2 text-xs font-semibold text-gray-500">
                    <Grid className="w-3 h-3" /> Overlay Pattern
                </Label>
                <div className="flex gap-2">
                    <Select 
                        value={PATTERN_PRESETS.find(p => p.value === style.overlayPattern) ? style.overlayPattern : 'custom'}
                        onValueChange={(v) => {
                            if (v === 'custom') setShowPatternInput(true)
                            else {
                                setShowPatternInput(false)
                                onUpdate({ style: { ...style, overlayPattern: v } })
                            }
                        }}
                    >
                        <SelectTrigger className="h-8 flex-1">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {PATTERN_PRESETS.map(opt => (
                                <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Button 
                        size="icon" 
                        variant="outline" 
                        className="h-8 w-8"
                        onClick={() => onUpdate({ style: { ...style, overlayPattern: 'dots' } })}
                    >
                        <Sparkles className="w-4 h-4" />
                    </Button>
                </div>
                {showPatternInput && (
                    <Input 
                        value={style.overlayPattern || ''} 
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => onUpdate({ style: { ...style, overlayPattern: e.target.value } })}
                        placeholder="dots, grid, url(...)"
                        className="h-8 mt-1"
                    />
                )}
            </div>
        </div>
    )
}


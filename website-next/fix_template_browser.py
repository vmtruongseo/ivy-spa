import os

file_path = r"c:\Khach hang\IVY spa\website-next\src\modules\nfc\components\designer\TemplateBrowser.tsx"
content = r"""'use client'

import React, { useEffect, useState } from 'react'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { getTemplates } from '../../actions/templateActions'
import { TEMPLATE_PRESETS } from '../../data/templatePresets'
import { Loader2, LayoutTemplate, Search, ArrowUpDown } from 'lucide-react'
import { Card } from '@/components/ui/card'
import dynamic from 'next/dynamic'

// Dynamically import CanvasRenderer to avoid SSR issues with Konva
const CanvasRenderer = dynamic(() => import('./CanvasRenderer'), {
  ssr: false,
  loading: () => <div className="w-full h-full bg-gray-100 animate-pulse" />
})

interface TemplateBrowserProps {
    onSelect: (template: any) => void
    variant?: 'sidebar' | 'full'
}

export function TemplateBrowser({ onSelect, variant = 'sidebar' }: TemplateBrowserProps) {
    const [templates, setTemplates] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [activeTab, setActiveTab] = useState<'presets' | 'saved'>('presets')
    const [search, setSearch] = useState('')
    const [sortBy, setSortBy] = useState<string>('newest')

    useEffect(() => {
        loadTemplates()
    }, [])

    const loadTemplates = async () => {
        try {
            const docs = await getTemplates()
            setTemplates(docs)
        } catch (error) {
            console.error('Failed to load templates', error)
        } finally {
            setLoading(false)
        }
    }

    const containerClass = variant === 'sidebar' 
        ? "w-64 border-l border-gray-200 bg-white flex flex-col h-full"
        : "w-full bg-white flex flex-col"

    const gridClass = variant === 'sidebar'
        ? "space-y-4"
        : "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"

    const getFilteredData = () => {
        const source = activeTab === 'presets' ? TEMPLATE_PRESETS : templates;
        
        return source
            .filter(item => item.name.toLowerCase().includes(search.toLowerCase()))
            .sort((a, b) => {
                if (sortBy === 'name_asc') return a.name.localeCompare(b.name);
                if (sortBy === 'name_desc') return b.name.localeCompare(a.name);
                // For saved templates, we might have createdAt
                if (sortBy === 'newest' && 'createdAt' in a && 'createdAt' in b) {
                    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
                }
                return 0;
            });
    }

    const filteredData = getFilteredData();

    return (
        <div className={containerClass}>
            <div className="p-4 border-b border-gray-200 space-y-4">
                {variant === 'sidebar' && (
                    <h3 className="font-semibold text-sm flex items-center gap-2">
                        <LayoutTemplate className="w-4 h-4" />
                        Templates
                    </h3>
                )}
                
                {/* Tabs */}
                <div className="flex gap-2">
                    <Button 
                        variant={activeTab === 'presets' ? 'default' : 'ghost'} 
                        size="sm" 
                        className={variant === 'sidebar' ? "flex-1" : "w-32"}
                        onClick={() => setActiveTab('presets')}
                    >
                        Presets
                    </Button>
                    <Button 
                        variant={activeTab === 'saved' ? 'default' : 'ghost'} 
                        size="sm" 
                        className={variant === 'sidebar' ? "flex-1" : "w-32"}
                        onClick={() => setActiveTab('saved')}
                    >
                        Saved
                    </Button>
                </div>

                {/* Control Bar (Full Mode) or Simple Search (Sidebar) */}
                {variant === 'full' ? (
                    <div className="flex items-center gap-4">
                        <div className="relative flex-1 max-w-sm">
                            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search templates..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-8"
                            />
                        </div>
                        <Select value={sortBy} onValueChange={setSortBy}>
                            <SelectTrigger className="w-[180px]">
                                <div className="flex items-center gap-2">
                                    <ArrowUpDown className="w-4 h-4" />
                                    <SelectValue placeholder="Sort by" />
                                </div>
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="newest">Newest First</SelectItem>
                                <SelectItem value="name_asc">Name (A-Z)</SelectItem>
                                <SelectItem value="name_desc">Name (Z-A)</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                ) : (
                    <div className="relative">
                        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-8 h-8 text-xs"
                        />
                    </div>
                )}
            </div>

            <ScrollArea className="flex-1 p-4">
                <div className={gridClass}>
                    {loading && activeTab === 'saved' && templates.length === 0 ? (
                        <div className="flex justify-center py-8 col-span-full">
                            <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
                        </div>
                    ) : (
                        filteredData.map(item => {
                            // Calculate aspect ratio for the container
                            // Default landscape: 1016/648 ≈ 1.56
                            // Vertical: 648/1016 ≈ 0.63
                            const width = 'width' in item ? item.width : item.dimensions?.width || 1016;
                            const height = 'height' in item ? item.height : item.dimensions?.height || 648;
                            const aspectRatio = width / height
                            const description = 'description' in item ? item.description : undefined;
                            
                            return (
                                <Card 
                                    key={item.id} 
                                    className="cursor-pointer hover:ring-2 hover:ring-primary transition-all overflow-hidden group flex flex-col"
                                    onClick={() => onSelect(item)}
                                >
                                    <div 
                                        className="bg-gray-100 relative overflow-hidden w-full flex items-center justify-center"
                                        style={{ aspectRatio: `${aspectRatio}` }}
                                    >
                                        <div className="pointer-events-none">
                                            <CanvasRenderer
                                                elements={Array.isArray(item.elements) ? item.elements : item.elements.front}
                                                width={width}
                                                height={height}
                                                scale={0.2}
                                                readOnly={true}
                                                backgroundColor="#ffffff"
                                            />
                                        </div>
                                        
                                        {/* Overlay for hover effect */}
                                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors" />
                                    </div>
                                    <div className="p-3 border-t border-gray-100 bg-white flex-1">
                                        <div className="text-sm font-medium truncate" title={item.name}>{item.name}</div>
                                        {description && (
                                            <div className="text-xs text-gray-500 truncate mt-1" title={description}>{description}</div>
                                        )}
                                    </div>
                                </Card>
                            )
                        })
                    )}
                    {!loading && filteredData.length === 0 && (
                         <div className="col-span-full text-center text-gray-500 py-8 text-sm">
                            No templates found
                        </div>
                    )}
                </div>
            </ScrollArea>
        </div>
    )
}
"""

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

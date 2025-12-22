'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2 } from 'lucide-react';
import MediaPicker from '../media/_components/MediaPicker';
import { BlockSettingsEditor } from './BlockSettingsEditor';

interface BlockFieldsProps {
    block: any;
    index: number;
    onUpdate: (index: number, field: string, value: any) => void;
    services: any[];
    staff: any[];
    categories: any[];
    packages: any[];
    products: any[];
    reviews: any[];
    onAddNested?: (colIndex: number) => void;
}

export default function BlockFields({ block, index, onUpdate, services, staff, categories, packages, products, reviews, onAddNested }: BlockFieldsProps) {

    // Helper for recursive nested updates
    const handleNestedUpdate = (colIndex: number, childIndex: number, field: string, value: any) => {
        // 1. Get current columns
        const columns = [...(block.columns || [])];
        // 2. Ensure column exists
        if (!columns[colIndex]) {
            columns[colIndex] = { content: [] };
        }
        // 3. Update specific child in content
        const content = [...(columns[colIndex].content || [])];
        content[childIndex] = { ...content[childIndex], [field]: value };

        columns[colIndex] = { ...columns[colIndex], content };

        // 4. Propagate up
        onUpdate(index, 'columns', columns);
    };

    const handleRemoveNested = (colIndex: number, childIndex: number) => {
        const columns = [...(block.columns || [])];
        if (!columns[colIndex]) return;

        const content = [...(columns[colIndex].content || [])];
        content.splice(childIndex, 1);
        columns[colIndex] = { ...columns[colIndex], content };

        onUpdate(index, 'columns', columns);
    };

    // Helper for array field updates
    const handleArrayUpdate = (field: string, arrayIndex: number, key: string, value: any) => {
        const newArray = [...(block[field] || [])];
        newArray[arrayIndex] = { ...newArray[arrayIndex], [key]: value };
        onUpdate(index, field, newArray);
    };

    const addItem = (field: string, initialItem: any) => {
        const newArray = [...(block[field] || []), initialItem];
        onUpdate(index, field, newArray);
    };

    const removeItem = (field: string, arrayIndex: number) => {
        const newArray = [...(block[field] || [])];
        newArray.splice(arrayIndex, 1);
        onUpdate(index, field, newArray);
    };

    // Helper for nested group updates
    const handleGroupUpdate = (groupField: string, key: string, value: any) => {
        onUpdate(index, groupField, { ...(block[groupField] || {}), [key]: value });
    };

    switch (block.blockType) {
        // ==================== HERO ====================
        case 'hero':
            return (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Heading</Label>
                        <Input value={block.heading || ''} onChange={(e) => onUpdate(index, 'heading', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Subheading</Label>
                        <Textarea value={block.subheading || ''} onChange={(e) => onUpdate(index, 'subheading', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Background Image</Label>
                        <MediaPicker value={block.backgroundImage} onSelect={(media) => onUpdate(index, 'backgroundImage', media)} />
                    </div>
                    <BlockSettingsEditor
                        settings={block.settings}
                        onUpdate={(k, v) => handleGroupUpdate('settings', k, v)}
                    />
                </div>
            );

        // ==================== CONTENT ====================
        case 'content':
            return (
                <div className="space-y-2">
                    <Label>Content (Rich Text)</Label>
                    <Textarea
                        value={block.content?.root?.children?.[0]?.children?.[0]?.text || ''}
                        onChange={(e) => {
                            const newContent = { root: { type: 'root', children: [{ type: 'paragraph', children: [{ type: 'text', text: e.target.value }] }] } };
                            onUpdate(index, 'content', newContent);
                        }}
                        rows={5}
                    />
                    <p className="text-xs text-gray-500">Rich text editing simplified for this view.</p>
                </div>
            );

        // ==================== HERO SLIDER (Full) ====================
        case 'heroSlider':
            return (
                <div className="space-y-4">
                    <div className="flex justify-between items-center">
                        <Label className="font-semibold">Slides</Label>
                        <Button size="sm" variant="outline" onClick={() => addItem('slides', { title: 'New Slide', type: 'image', primaryAction: { type: 'booking' }, secondaryAction: { type: 'link' } })}><Plus className="w-4 h-4 mr-1" /> Add Slide</Button>
                    </div>
                    {block.slides?.map((slide: any, i: number) => (
                        <div key={i} className="border p-4 rounded space-y-4 relative bg-gray-50">
                            <div className="flex justify-between items-center">
                                <span className="font-medium text-sm">Slide {i + 1}</span>
                                <Button variant="ghost" size="icon" className="text-red-500" onClick={() => removeItem('slides', i)}><Trash2 className="w-4 h-4" /></Button>
                            </div>
                            {/* Type & Title */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Type</Label>
                                    <Select value={slide.type || 'image'} onValueChange={(v) => handleArrayUpdate('slides', i, 'type', v)}>
                                        <SelectTrigger><SelectValue /></SelectTrigger>
                                        <SelectContent><SelectItem value="image">Image</SelectItem><SelectItem value="video">Video</SelectItem></SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>Title</Label>
                                    <Input value={slide.title || ''} onChange={(e) => handleArrayUpdate('slides', i, 'title', e.target.value)} />
                                </div>
                            </div>
                            {/* Highlight & Description */}
                            <div className="space-y-2">
                                <Label>Highlight Text</Label>
                                <Input value={slide.highlightText || ''} onChange={(e) => handleArrayUpdate('slides', i, 'highlightText', e.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label>Description</Label>
                                <Textarea value={slide.description || ''} onChange={(e) => handleArrayUpdate('slides', i, 'description', e.target.value)} rows={2} />
                            </div>
                            {/* Media */}
                            {slide.type === 'image' ? (
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Image (Upload)</Label>
                                        <MediaPicker value={slide.image} onSelect={(media) => handleArrayUpdate('slides', i, 'image', media)} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Image URL (External)</Label>
                                        <Input value={slide.imageUrl || ''} onChange={(e) => handleArrayUpdate('slides', i, 'imageUrl', e.target.value)} placeholder="https://..." />
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    <Label>Video URL</Label>
                                    <Input value={slide.videoUrl || slide.externalVideoUrl || ''} onChange={(e) => handleArrayUpdate('slides', i, 'videoUrl', e.target.value)} placeholder="https://youtube.com/..." />
                                </div>
                            )}
                            {/* Primary Action */}
                            <div className="border p-3 rounded space-y-2 bg-white">
                                <Label className="text-sm font-medium">Primary Action</Label>
                                <div className="grid grid-cols-3 gap-2">
                                    <Input placeholder="Label" value={slide.primaryAction?.label || ''} onChange={(e) => handleArrayUpdate('slides', i, 'primaryAction', { ...slide.primaryAction, label: e.target.value })} />
                                    <Select value={slide.primaryAction?.type || 'booking'} onValueChange={(v) => handleArrayUpdate('slides', i, 'primaryAction', { ...slide.primaryAction, type: v })}>
                                        <SelectTrigger><SelectValue /></SelectTrigger>
                                        <SelectContent><SelectItem value="link">Link</SelectItem><SelectItem value="booking">Booking</SelectItem></SelectContent>
                                    </Select>
                                    <Input placeholder="URL" value={slide.primaryAction?.url || ''} onChange={(e) => handleArrayUpdate('slides', i, 'primaryAction', { ...slide.primaryAction, url: e.target.value })} />
                                </div>
                            </div>
                            {/* Secondary Action */}
                            <div className="border p-3 rounded space-y-2 bg-white">
                                <Label className="text-sm font-medium">Secondary Action</Label>
                                <div className="grid grid-cols-3 gap-2">
                                    <Input placeholder="Label" value={slide.secondaryAction?.label || ''} onChange={(e) => handleArrayUpdate('slides', i, 'secondaryAction', { ...slide.secondaryAction, label: e.target.value })} />
                                    <Select value={slide.secondaryAction?.type || 'link'} onValueChange={(v) => handleArrayUpdate('slides', i, 'secondaryAction', { ...slide.secondaryAction, type: v })}>
                                        <SelectTrigger><SelectValue /></SelectTrigger>
                                        <SelectContent><SelectItem value="link">Link</SelectItem><SelectItem value="booking">Booking</SelectItem></SelectContent>
                                    </Select>
                                    <Input placeholder="URL" value={slide.secondaryAction?.url || ''} onChange={(e) => handleArrayUpdate('slides', i, 'secondaryAction', { ...slide.secondaryAction, url: e.target.value })} />
                                </div>
                            </div>
                            {/* Badges */}
                            <div className="border p-3 rounded space-y-2 bg-white">
                                <div className="flex justify-between items-center">
                                    <Label className="text-sm font-medium">Badges</Label>
                                    <Button size="sm" variant="ghost" onClick={() => handleArrayUpdate('slides', i, 'badges', [...(slide.badges || []), { label: '', icon: 'star', gold: false }])}><Plus className="w-3 h-3" /></Button>
                                </div>
                                {slide.badges?.map((badge: any, bi: number) => (
                                    <div key={bi} className="flex gap-2 items-center">
                                        <Input placeholder="Label" className="flex-1" value={badge.label || ''} onChange={(e) => {
                                            const newBadges = [...slide.badges]; newBadges[bi] = { ...badge, label: e.target.value };
                                            handleArrayUpdate('slides', i, 'badges', newBadges);
                                        }} />
                                        <Select value={badge.icon || 'star'} onValueChange={(v) => {
                                            const newBadges = [...slide.badges]; newBadges[bi] = { ...badge, icon: v };
                                            handleArrayUpdate('slides', i, 'badges', newBadges);
                                        }}>
                                            <SelectTrigger className="w-24"><SelectValue /></SelectTrigger>
                                            <SelectContent><SelectItem value="star">Star</SelectItem><SelectItem value="shield">Shield</SelectItem><SelectItem value="award">Award</SelectItem><SelectItem value="users">Users</SelectItem><SelectItem value="heart">Heart</SelectItem></SelectContent>
                                        </Select>
                                        <label className="flex items-center gap-1 text-xs"><input type="checkbox" checked={badge.gold || false} onChange={(e) => {
                                            const newBadges = [...slide.badges]; newBadges[bi] = { ...badge, gold: e.target.checked };
                                            handleArrayUpdate('slides', i, 'badges', newBadges);
                                        }} /> Gold</label>
                                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => {
                                            const newBadges = slide.badges.filter((_: any, idx: number) => idx !== bi);
                                            handleArrayUpdate('slides', i, 'badges', newBadges);
                                        }}><Trash2 className="w-3 h-3" /></Button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            );

        // ==================== GALLERY ====================
        case 'gallery':
            return (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Heading</Label>
                        <Input value={block.heading || ''} onChange={(e) => onUpdate(index, 'heading', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <div className="flex justify-between items-center">
                            <Label>Images</Label>
                            <Button size="sm" variant="outline" onClick={() => addItem('images', { image: null, caption: '' })}><Plus className="w-4 h-4 mr-1" /> Add Image</Button>
                        </div>
                        {block.images?.map((img: any, imgIndex: number) => (
                            <div key={imgIndex} className="flex gap-2 items-start border p-2 rounded">
                                <div className="flex-1 space-y-2">
                                    <MediaPicker value={img.image} onSelect={(media) => handleArrayUpdate('images', imgIndex, 'image', media)} />
                                    <Input placeholder="Caption" value={img.caption || ''} onChange={(e) => handleArrayUpdate('images', imgIndex, 'caption', e.target.value)} />
                                </div>
                                <Button variant="ghost" size="icon" onClick={() => removeItem('images', imgIndex)}><Trash2 className="w-4 h-4" /></Button>
                            </div>
                        ))}
                    </div>
                </div>
            );

        // ==================== CTA ====================
        case 'cta':
            return (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Heading</Label>
                        <Input value={block.heading || ''} onChange={(e) => onUpdate(index, 'heading', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Subheading</Label>
                        <Textarea value={block.subheading || ''} onChange={(e) => onUpdate(index, 'subheading', e.target.value)} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Button Text</Label>
                            <Input value={block.buttonText || ''} onChange={(e) => onUpdate(index, 'buttonText', e.target.value)} />
                        </div>
                        <div className="space-y-2">
                            <Label>Button Link</Label>
                            <Input value={block.buttonLink || ''} onChange={(e) => onUpdate(index, 'buttonLink', e.target.value)} />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label>Background Image</Label>
                        <MediaPicker value={block.backgroundImage} onSelect={(media) => onUpdate(index, 'backgroundImage', media)} />
                    </div>
                </div>
            );

        // ==================== SERVICE GRID ====================
        case 'serviceGrid':
            return (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Heading</Label>
                        <Input value={block.heading || ''} onChange={(e) => onUpdate(index, 'heading', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Description</Label>
                        <Textarea value={block.description || ''} onChange={(e) => onUpdate(index, 'description', e.target.value)} />
                    </div>
                    <div className="border rounded p-3 max-h-60 overflow-y-auto space-y-2">
                        <Label>Select Services</Label>
                        {services.map(service => (
                            <div key={service.id} className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={(block.services || []).some((s: any) => (typeof s === 'string' ? s : s.id) === service.id)}
                                    onChange={(e) => {
                                        const current = block.services || [];
                                        const newServices = e.target.checked
                                            ? [...current, service.id]
                                            : current.filter((s: any) => (typeof s === 'string' ? s : s.id) !== service.id);
                                        onUpdate(index, 'services', newServices);
                                    }}
                                />
                                <span>{service.name}</span>
                            </div>
                        ))}
                    </div>
                </div>
            );

        // ==================== SERVICE MATRIX ====================
        case 'serviceMatrix':
            return (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Heading</Label>
                        <Input value={block.heading || ''} onChange={(e) => onUpdate(index, 'heading', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Subheading</Label>
                        <Textarea value={block.subheading || ''} onChange={(e) => onUpdate(index, 'subheading', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Card Image Ratio</Label>
                        <Select value={block.imageAspectRatio || '3/4'} onValueChange={(v) => onUpdate(index, 'imageAspectRatio', v)}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="1/1">Square (1:1)</SelectItem>
                                <SelectItem value="3/4">Portrait (3:4)</SelectItem>
                                <SelectItem value="4/3">Landscape (4:3)</SelectItem>
                                <SelectItem value="16/9">Wide (16:9)</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="border rounded p-3 max-h-60 overflow-y-auto space-y-2">
                        <Label>Select Categories</Label>
                        {categories.map(category => (
                            <div key={category.id} className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={(block.categories || []).some((c: any) => (typeof c === 'string' ? c : c.id) === category.id)}
                                    onChange={(e) => {
                                        const current = block.categories || [];
                                        const newCategories = e.target.checked
                                            ? [...current, category.id]
                                            : current.filter((c: any) => (typeof c === 'string' ? c : c.id) !== category.id);
                                        onUpdate(index, 'categories', newCategories);
                                    }}
                                />
                                <span>{category.name}</span>
                            </div>
                        ))}
                    </div>
                </div>
            );

        // ==================== FAQ (Full) ====================
        case 'faq':
            return (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Heading</Label>
                        <Input value={block.heading || ''} onChange={(e) => onUpdate(index, 'heading', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Subheading</Label>
                        <Input value={block.subheading || ''} onChange={(e) => onUpdate(index, 'subheading', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Source</Label>
                        <Select value={block.source || 'manual'} onValueChange={(v) => onUpdate(index, 'source', v)}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent><SelectItem value="manual">Manual Input</SelectItem><SelectItem value="collection">From Collection</SelectItem></SelectContent>
                        </Select>
                    </div>
                    {block.source !== 'collection' && (
                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <Label>Questions</Label>
                                <Button size="sm" variant="outline" onClick={() => addItem('questions', { question: '', answer: '' })}><Plus className="w-4 h-4 mr-1" /> Add</Button>
                            </div>
                            {block.questions?.map((item: any, i: number) => (
                                <div key={i} className="flex gap-2 items-start border p-2 rounded">
                                    <div className="space-y-2 flex-1">
                                        <Input placeholder="Question" value={item.question || ''} onChange={(e) => handleArrayUpdate('questions', i, 'question', e.target.value)} />
                                        <Textarea placeholder="Answer" value={item.answer || ''} onChange={(e) => handleArrayUpdate('questions', i, 'answer', e.target.value)} />
                                    </div>
                                    <Button variant="ghost" size="icon" onClick={() => removeItem('questions', i)}><Trash2 className="w-4 h-4" /></Button>
                                </div>
                            ))}
                        </div>
                    )}
                    {block.source === 'collection' && (
                        <div className="space-y-2">
                            <Label>Limit</Label>
                            <Input type="number" value={block.limit || 10} onChange={(e) => onUpdate(index, 'limit', parseInt(e.target.value))} />
                        </div>
                    )}
                </div>
            );

        // ==================== TESTIMONIALS ====================
        case 'testimonials':
            return (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Heading</Label>
                        <Input value={block.heading || ''} onChange={(e) => onUpdate(index, 'heading', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Subheading</Label>
                        <Textarea value={block.subheading || ''} onChange={(e) => onUpdate(index, 'subheading', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Limit</Label>
                        <Input type="number" value={block.limit || 10} onChange={(e) => onUpdate(index, 'limit', parseInt(e.target.value))} />
                    </div>
                    <p className="text-xs text-gray-500">Testimonials are fetched dynamically from the reviews collection.</p>
                </div>
            );

        // ==================== BLOG PREVIEW ====================
        case 'blogPreview':
            return (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Heading</Label>
                        <Input value={block.heading || ''} onChange={(e) => onUpdate(index, 'heading', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Subheading</Label>
                        <Textarea value={block.subheading || ''} onChange={(e) => onUpdate(index, 'subheading', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Limit</Label>
                        <Input type="number" value={block.limit || 3} onChange={(e) => onUpdate(index, 'limit', parseInt(e.target.value))} />
                    </div>
                    <p className="text-xs text-gray-500">Blog posts are fetched dynamically.</p>
                </div>
            );

        // ==================== CERTIFICATES ====================
        case 'certificates':
            return (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Heading</Label>
                        <Input value={block.heading || ''} onChange={(e) => onUpdate(index, 'heading', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <div className="flex justify-between items-center">
                            <Label>Certificate Images</Label>
                            <Button size="sm" variant="outline" onClick={() => addItem('images', { image: null, caption: '' })}><Plus className="w-4 h-4 mr-1" /> Add</Button>
                        </div>
                        {block.images?.map((img: any, imgIndex: number) => (
                            <div key={imgIndex} className="flex gap-2 items-start border p-2 rounded">
                                <div className="flex-1 space-y-2">
                                    <MediaPicker value={img.image} onSelect={(media) => handleArrayUpdate('images', imgIndex, 'image', media)} />
                                    <Input placeholder="Caption" value={img.caption || ''} onChange={(e) => handleArrayUpdate('images', imgIndex, 'caption', e.target.value)} />
                                </div>
                                <Button variant="ghost" size="icon" onClick={() => removeItem('images', imgIndex)}><Trash2 className="w-4 h-4" /></Button>
                            </div>
                        ))}
                    </div>
                </div>
            );

        // ==================== SOCIAL PROOF ====================
        case 'socialProof':
            return (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <div className="flex justify-between items-center">
                            <Label>Stats</Label>
                            <Button size="sm" variant="outline" onClick={() => addItem('stats', { value: '', label: '', icon: 'users' })}><Plus className="w-4 h-4 mr-1" /> Add Stat</Button>
                        </div>
                        {block.stats?.map((stat: any, i: number) => (
                            <div key={i} className="flex gap-2 items-start border p-2 rounded">
                                <div className="grid grid-cols-3 gap-2 flex-1">
                                    <Input placeholder="Value (e.g., 10,000+)" value={stat.value || ''} onChange={(e) => handleArrayUpdate('stats', i, 'value', e.target.value)} />
                                    <Input placeholder="Label" value={stat.label || ''} onChange={(e) => handleArrayUpdate('stats', i, 'label', e.target.value)} />
                                    <Select value={stat.icon || 'users'} onValueChange={(v) => handleArrayUpdate('stats', i, 'icon', v)}>
                                        <SelectTrigger><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="users">Users</SelectItem>
                                            <SelectItem value="star">Star</SelectItem>
                                            <SelectItem value="award">Award</SelectItem>
                                            <SelectItem value="calendar">Calendar</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <Button variant="ghost" size="icon" onClick={() => removeItem('stats', i)}><Trash2 className="w-4 h-4" /></Button>
                            </div>
                        ))}
                    </div>
                </div>
            );

        // ==================== PROCESS ====================
        case 'process':
            return (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Heading</Label>
                        <Input value={block.heading || ''} onChange={(e) => onUpdate(index, 'heading', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <div className="flex justify-between items-center">
                            <Label>Steps</Label>
                            <Button size="sm" variant="outline" onClick={() => addItem('steps', { title: '', description: '', icon: 'calendar' })}><Plus className="w-4 h-4 mr-1" /> Add Step</Button>
                        </div>
                        {block.steps?.map((step: any, i: number) => (
                            <div key={i} className="flex gap-2 items-start border p-2 rounded">
                                <span className="text-sm font-bold text-gray-400 pt-2 w-6">{i + 1}</span>
                                <div className="space-y-2 flex-1">
                                    <div className="grid grid-cols-2 gap-2">
                                        <Input placeholder="Title" value={step.title || ''} onChange={(e) => handleArrayUpdate('steps', i, 'title', e.target.value)} />
                                        <Select value={step.icon || 'calendar'} onValueChange={(v) => handleArrayUpdate('steps', i, 'icon', v)}>
                                            <SelectTrigger><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="calendar">Calendar</SelectItem>
                                                <SelectItem value="search">Search</SelectItem>
                                                <SelectItem value="sparkles">Sparkles</SelectItem>
                                                <SelectItem value="heart">Heart</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <Textarea placeholder="Description" value={step.description || ''} onChange={(e) => handleArrayUpdate('steps', i, 'description', e.target.value)} />
                                </div>
                                <Button variant="ghost" size="icon" onClick={() => removeItem('steps', i)}><Trash2 className="w-4 h-4" /></Button>
                            </div>
                        ))}
                    </div>
                </div>
            );

        // ==================== WHY CHOOSE US ====================
        case 'whyChooseUs':
            return (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Heading</Label>
                        <Input value={block.heading || ''} onChange={(e) => onUpdate(index, 'heading', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <div className="flex justify-between items-center">
                            <Label>Features</Label>
                            <Button size="sm" variant="outline" onClick={() => addItem('features', { title: '', description: '', icon: 'award' })}><Plus className="w-4 h-4 mr-1" /> Add Feature</Button>
                        </div>
                        {block.features?.map((feature: any, i: number) => (
                            <div key={i} className="flex gap-2 items-start border p-2 rounded">
                                <div className="space-y-2 flex-1">
                                    <div className="grid grid-cols-2 gap-2">
                                        <Input placeholder="Title" value={feature.title || ''} onChange={(e) => handleArrayUpdate('features', i, 'title', e.target.value)} />
                                        <Select value={feature.icon || 'award'} onValueChange={(v) => handleArrayUpdate('features', i, 'icon', v)}>
                                            <SelectTrigger><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="award">Award</SelectItem>
                                                <SelectItem value="users">Users</SelectItem>
                                                <SelectItem value="shieldCheck">Shield Check</SelectItem>
                                                <SelectItem value="sparkles">Sparkles</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <Textarea placeholder="Description" value={feature.description || ''} onChange={(e) => handleArrayUpdate('features', i, 'description', e.target.value)} />
                                </div>
                                <Button variant="ghost" size="icon" onClick={() => removeItem('features', i)}><Trash2 className="w-4 h-4" /></Button>
                            </div>
                        ))}
                    </div>
                </div>
            );

        // ==================== ABOUT INTRO ====================
        case 'aboutIntro':
            return (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Heading</Label>
                        <Input value={block.heading || ''} onChange={(e) => onUpdate(index, 'heading', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Subheading</Label>
                        <Input value={block.subheading || ''} onChange={(e) => onUpdate(index, 'subheading', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Description</Label>
                        <Textarea value={block.description || ''} onChange={(e) => onUpdate(index, 'description', e.target.value)} rows={4} />
                    </div>
                    <div className="space-y-2">
                        <div className="flex justify-between items-center">
                            <Label>Pillars (3 Required)</Label>
                            {(block.pillars?.length || 0) < 3 && <Button size="sm" variant="outline" onClick={() => addItem('pillars', { title: '', description: '', icon: 'heart' })}><Plus className="w-4 h-4 mr-1" /> Add</Button>}
                        </div>
                        {block.pillars?.map((pillar: any, i: number) => (
                            <div key={i} className="flex gap-2 items-start border p-2 rounded">
                                <div className="space-y-2 flex-1">
                                    <div className="grid grid-cols-2 gap-2">
                                        <Input placeholder="Title" value={pillar.title || ''} onChange={(e) => handleArrayUpdate('pillars', i, 'title', e.target.value)} />
                                        <Select value={pillar.icon || 'heart'} onValueChange={(v) => handleArrayUpdate('pillars', i, 'icon', v)}>
                                            <SelectTrigger><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="brain">Brain</SelectItem>
                                                <SelectItem value="heart">Heart</SelectItem>
                                                <SelectItem value="handHeart">Hand Heart</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <Input placeholder="Description" value={pillar.description || ''} onChange={(e) => handleArrayUpdate('pillars', i, 'description', e.target.value)} />
                                </div>
                                <Button variant="ghost" size="icon" onClick={() => removeItem('pillars', i)}><Trash2 className="w-4 h-4" /></Button>
                            </div>
                        ))}
                    </div>
                </div>
            );

        // ==================== ABOUT ====================
        case 'about':
            return (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Title</Label>
                        <Input value={block.title || ''} onChange={(e) => onUpdate(index, 'title', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Content</Label>
                        <Textarea value={block.content || ''} onChange={(e) => onUpdate(index, 'content', e.target.value)} rows={4} />
                    </div>
                    <div className="space-y-2">
                        <Label>Image</Label>
                        <MediaPicker value={block.image} onSelect={(media) => onUpdate(index, 'image', media)} />
                    </div>
                </div>
            );

        // ==================== TIMELINE ====================
        case 'timeline':
            return (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <div className="flex justify-between items-center">
                            <Label>Timeline Items</Label>
                            <Button size="sm" variant="outline" onClick={() => addItem('items', { year: '', title: '', description: '', icon: 'store', highlights: [] })}><Plus className="w-4 h-4 mr-1" /> Add Event</Button>
                        </div>
                        {block.items?.map((item: any, i: number) => (
                            <div key={i} className="border p-3 rounded space-y-2">
                                <div className="flex justify-between">
                                    <span className="font-medium text-sm">Event {i + 1}</span>
                                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => removeItem('items', i)}><Trash2 className="w-4 h-4" /></Button>
                                </div>
                                <div className="grid grid-cols-3 gap-2">
                                    <Input placeholder="Year" value={item.year || ''} onChange={(e) => handleArrayUpdate('items', i, 'year', e.target.value)} />
                                    <Input placeholder="Title" value={item.title || ''} onChange={(e) => handleArrayUpdate('items', i, 'title', e.target.value)} className="col-span-2" />
                                </div>
                                <div className="grid grid-cols-4 gap-2">
                                    <Textarea placeholder="Description" value={item.description || ''} onChange={(e) => handleArrayUpdate('items', i, 'description', e.target.value)} className="col-span-3" />
                                    <Select value={item.icon || 'store'} onValueChange={(v) => handleArrayUpdate('items', i, 'icon', v)}>
                                        <SelectTrigger><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="store">Store</SelectItem>
                                            <SelectItem value="trendingUp">Trending Up</SelectItem>
                                            <SelectItem value="trophy">Trophy</SelectItem>
                                            <SelectItem value="zap">Zap</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                {/* Highlights */}
                                <div className="pl-4 border-l-2 space-y-1">
                                    <div className="flex justify-between items-center">
                                        <span className="text-xs text-gray-500">Highlights</span>
                                        <Button size="sm" variant="ghost" className="h-5 text-xs" onClick={() => {
                                            const newHighlights = [...(item.highlights || []), { text: '' }];
                                            handleArrayUpdate('items', i, 'highlights', newHighlights);
                                        }}><Plus className="w-3 h-3" /></Button>
                                    </div>
                                    {item.highlights?.map((h: any, hi: number) => (
                                        <div key={hi} className="flex gap-1">
                                            <Input className="h-7 text-sm" placeholder="Highlight text" value={h.text || ''} onChange={(e) => {
                                                const newHighlights = [...item.highlights]; newHighlights[hi] = { text: e.target.value };
                                                handleArrayUpdate('items', i, 'highlights', newHighlights);
                                            }} />
                                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => {
                                                const newHighlights = item.highlights.filter((_: any, idx: number) => idx !== hi);
                                                handleArrayUpdate('items', i, 'highlights', newHighlights);
                                            }}><Trash2 className="w-3 h-3" /></Button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            );

        // ==================== TEAM ====================
        case 'team':
            return (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Title</Label>
                        <Input value={block.title || ''} onChange={(e) => onUpdate(index, 'title', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Subtitle</Label>
                        <Input value={block.subtitle || ''} onChange={(e) => onUpdate(index, 'subtitle', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Description</Label>
                        <Textarea value={block.description || ''} onChange={(e) => onUpdate(index, 'description', e.target.value)} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Mode</Label>
                            <Select value={block.mode || 'manual'} onValueChange={(v) => onUpdate(index, 'mode', v)}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="manual">Manual Selection</SelectItem>
                                    <SelectItem value="group">By Group</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Layout</Label>
                            <Select value={block.layout || '4-col'} onValueChange={(v) => onUpdate(index, 'layout', v)}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="1-col">1 Column</SelectItem>
                                    <SelectItem value="2-col">2 Columns</SelectItem>
                                    <SelectItem value="3-col">3 Columns</SelectItem>
                                    <SelectItem value="4-col">4 Columns</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    {block.mode === 'group' && (
                        <div className="space-y-2">
                            <Label>Group</Label>
                            <Select value={block.group || 'staff'} onValueChange={(v) => onUpdate(index, 'group', v)}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="founder">Founders</SelectItem>
                                    <SelectItem value="bod">Board of Directors</SelectItem>
                                    <SelectItem value="staff">Staff</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    )}
                    {block.mode === 'manual' && (
                        <div className="border rounded p-3 max-h-60 overflow-y-auto space-y-2">
                            <Label>Select Team Members</Label>
                            {staff.map(member => (
                                <div key={member.id} className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        checked={(block.staff || []).some((s: any) => (typeof s === 'string' ? s : s.id) === member.id)}
                                        onChange={(e) => {
                                            const current = block.staff || [];
                                            const newStaff = e.target.checked
                                                ? [...current, member.id]
                                                : current.filter((s: any) => (typeof s === 'string' ? s : s.id) !== member.id);
                                            onUpdate(index, 'staff', newStaff);
                                        }}
                                    />
                                    <span>{member.name}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            );

        // ==================== BEST SELLER ====================
        case 'bestSeller':
            return (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Heading</Label>
                        <Input value={block.heading || ''} onChange={(e) => onUpdate(index, 'heading', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Subheading</Label>
                        <Textarea value={block.subheading || ''} onChange={(e) => onUpdate(index, 'subheading', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Limit (4-20)</Label>
                        <Input type="number" min={4} max={20} value={block.limit || 8} onChange={(e) => onUpdate(index, 'limit', parseInt(e.target.value))} />
                    </div>
                    <p className="text-xs text-gray-500">Best seller services are fetched dynamically based on popularity.</p>
                </div>
            );

        // ==================== FEATURED PACKAGES ====================
        case 'featuredPackages':
        case 'featured-packages':
            return (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Title</Label>
                        <Input value={block.title || ''} onChange={(e) => onUpdate(index, 'title', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Subtitle</Label>
                        <Textarea value={block.subtitle || ''} onChange={(e) => onUpdate(index, 'subtitle', e.target.value)} />
                    </div>
                    <div className="border rounded p-3 max-h-60 overflow-y-auto space-y-2">
                        <Label>Select Packages</Label>
                        {packages.map(pkg => (
                            <div key={pkg.id} className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={(block.packages || []).some((p: any) => (typeof p === 'string' ? p : p.id) === pkg.id)}
                                    onChange={(e) => {
                                        const current = block.packages || [];
                                        const newPackages = e.target.checked
                                            ? [...current, pkg.id]
                                            : current.filter((p: any) => (typeof p === 'string' ? p : p.id) !== pkg.id);
                                        onUpdate(index, 'packages', newPackages);
                                    }}
                                />
                                <span>{pkg.name}</span>
                            </div>
                        ))}
                    </div>
                </div>
            );

        // ==================== CONTACT HERO ====================
        case 'contactHero':
            return (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Heading</Label>
                        <Input value={block.heading || ''} onChange={(e) => onUpdate(index, 'heading', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Subheading</Label>
                        <Textarea value={block.subheading || ''} onChange={(e) => onUpdate(index, 'subheading', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Background Image</Label>
                        <MediaPicker value={block.backgroundImage} onSelect={(media) => onUpdate(index, 'backgroundImage', media)} />
                    </div>
                </div>
            );

        // ==================== CONTACT LOCATIONS ====================
        case 'contactLocations':
            return (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Title</Label>
                        <Input value={block.title || ''} onChange={(e) => onUpdate(index, 'title', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Description</Label>
                        <Textarea value={block.description || ''} onChange={(e) => onUpdate(index, 'description', e.target.value)} />
                    </div>
                    <p className="text-xs text-gray-500">Locations are fetched dynamically.</p>
                </div>
            );

        // ==================== REVIEWS HUB ====================
        case 'reviewsHub':
            return (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Heading</Label>
                        <Input value={block.heading || ''} onChange={(e) => onUpdate(index, 'heading', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Subheading</Label>
                        <Textarea value={block.subheading || ''} onChange={(e) => onUpdate(index, 'subheading', e.target.value)} />
                    </div>
                    <div className="border p-3 rounded space-y-2">
                        <Label className="text-sm font-medium">Tab Labels</Label>
                        <div className="grid grid-cols-2 gap-2">
                            <Input placeholder="Reviews Label" value={block.tabs?.reviewsLabel || ''} onChange={(e) => handleGroupUpdate('tabs', 'reviewsLabel', e.target.value)} />
                            <Input placeholder="Gallery Label" value={block.tabs?.galleryLabel || ''} onChange={(e) => handleGroupUpdate('tabs', 'galleryLabel', e.target.value)} />
                            <Input placeholder="Stories Label" value={block.tabs?.storiesLabel || ''} onChange={(e) => handleGroupUpdate('tabs', 'storiesLabel', e.target.value)} />
                            <Input placeholder="Testimonials Label" value={block.tabs?.testimonialsLabel || ''} onChange={(e) => handleGroupUpdate('tabs', 'testimonialsLabel', e.target.value)} />
                        </div>
                    </div>
                </div>
            );

        // ==================== PRICING ====================
        case 'pricing':
            return (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Heading</Label>
                        <Input value={block.heading || ''} onChange={(e) => onUpdate(index, 'heading', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Subheading</Label>
                        <Textarea value={block.subheading || ''} onChange={(e) => onUpdate(index, 'subheading', e.target.value)} />
                    </div>
                    <p className="text-xs text-gray-500">Pricing data is fetched dynamically from services.</p>
                </div>
            );

        // ==================== PROMOTIONS ====================
        case 'promotions':
            return (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Heading</Label>
                        <Input value={block.heading || ''} onChange={(e) => onUpdate(index, 'heading', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Subheading</Label>
                        <Textarea value={block.subheading || ''} onChange={(e) => onUpdate(index, 'subheading', e.target.value)} />
                    </div>
                    <p className="text-xs text-gray-500">Promotions are fetched dynamically.</p>
                </div>
            );

        // ==================== NEWSLETTER ====================
        case 'newsletter':
            return (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Heading</Label>
                        <Input value={block.heading || ''} onChange={(e) => onUpdate(index, 'heading', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Subheading</Label>
                        <Textarea value={block.subheading || ''} onChange={(e) => onUpdate(index, 'subheading', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Button Text</Label>
                        <Input value={block.buttonText || ''} onChange={(e) => onUpdate(index, 'buttonText', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <div className="flex justify-between items-center">
                            <Label>Benefits</Label>
                            <Button size="sm" variant="outline" onClick={() => addItem('benefits', { text: '' })}><Plus className="w-4 h-4 mr-1" /> Add</Button>
                        </div>
                        {block.benefits?.map((b: any, i: number) => (
                            <div key={i} className="flex gap-2">
                                <Input value={b.text || ''} onChange={(e) => handleArrayUpdate('benefits', i, 'text', e.target.value)} placeholder="Benefit text" />
                                <Button variant="ghost" size="icon" onClick={() => removeItem('benefits', i)}><Trash2 className="w-4 h-4" /></Button>
                            </div>
                        ))}
                    </div>
                </div>
            );

        // ==================== PACKAGES LIST ====================
        case 'packagesList':
            return (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Heading</Label>
                        <Input value={block.heading || ''} onChange={(e) => onUpdate(index, 'heading', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Subheading</Label>
                        <Textarea value={block.subheading || ''} onChange={(e) => onUpdate(index, 'subheading', e.target.value)} />
                    </div>
                    <p className="text-xs text-gray-500">Packages are fetched dynamically.</p>
                </div>
            );

        // ==================== VIDEO GALLERY ====================
        case 'videoGallery':
            return (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Heading</Label>
                        <Input value={block.heading || ''} onChange={(e) => onUpdate(index, 'heading', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <div className="flex justify-between items-center">
                            <Label>Videos</Label>
                            <Button size="sm" variant="outline" onClick={() => addItem('videos', { videoUrl: '', title: '', description: '' })}><Plus className="w-4 h-4 mr-1" /> Add Video</Button>
                        </div>
                        {block.videos?.map((video: any, i: number) => (
                            <div key={i} className="flex gap-2 items-start border p-2 rounded">
                                <div className="flex-1 space-y-2">
                                    <Input placeholder="Video URL" value={video.videoUrl || ''} onChange={(e) => handleArrayUpdate('videos', i, 'videoUrl', e.target.value)} />
                                    <Input placeholder="Title" value={video.title || ''} onChange={(e) => handleArrayUpdate('videos', i, 'title', e.target.value)} />
                                    <Textarea placeholder="Description" value={video.description || ''} onChange={(e) => handleArrayUpdate('videos', i, 'description', e.target.value)} />
                                </div>
                                <Button variant="ghost" size="icon" onClick={() => removeItem('videos', i)}><Trash2 className="w-4 h-4" /></Button>
                            </div>
                        ))}
                    </div>
                </div>
            );

        // ==================== BEAUTY JOURNEYS ====================
        case 'beautyJourneys':
            return (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Heading</Label>
                        <Input value={block.heading || ''} onChange={(e) => onUpdate(index, 'heading', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Subheading</Label>
                        <Textarea value={block.subheading || ''} onChange={(e) => onUpdate(index, 'subheading', e.target.value)} />
                    </div>
                </div>
            );

        // ==================== SERVICE SEARCH ====================
        case 'serviceSearch':
            return (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Title</Label>
                        <Input value={block.title || ''} onChange={(e) => onUpdate(index, 'title', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Placeholder</Label>
                        <Input value={block.placeholder || ''} onChange={(e) => onUpdate(index, 'placeholder', e.target.value)} />
                    </div>
                </div>
            );

        // ==================== CONTACT FORM ====================
        case 'contactForm':
            return (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Heading</Label>
                        <Input value={block.heading || ''} onChange={(e) => onUpdate(index, 'heading', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Subheading</Label>
                        <Textarea value={block.subheading || ''} onChange={(e) => onUpdate(index, 'subheading', e.target.value)} />
                    </div>
                </div>
            );

        // ==================== CONTACT MAP ====================
        case 'contactMap':
            return (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Heading</Label>
                        <Input value={block.heading || ''} onChange={(e) => onUpdate(index, 'heading', e.target.value)} />
                    </div>
                </div>
            );

        // ==================== CONTACT ALTERNATIVE ====================
        case 'contactAlternative':
            return (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Heading</Label>
                        <Input value={block.heading || ''} onChange={(e) => onUpdate(index, 'heading', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Subheading</Label>
                        <Textarea value={block.subheading || ''} onChange={(e) => onUpdate(index, 'subheading', e.target.value)} />
                    </div>
                </div>
            );

        // ==================== FILTER BLOCK ====================
        case 'filter':
        case 'filterBlock':
            return (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Heading</Label>
                        <Input value={block.heading || ''} onChange={(e) => onUpdate(index, 'heading', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Filter Type</Label>
                        <Select value={block.filterType || 'category'} onValueChange={(v) => onUpdate(index, 'filterType', v)}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="category">Category</SelectItem>
                                <SelectItem value="price">Price Range</SelectItem>
                                <SelectItem value="rating">Rating</SelectItem>
                                <SelectItem value="custom">Custom</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label>Layout</Label>
                        <Select value={block.layout || 'horizontal'} onValueChange={(v) => onUpdate(index, 'layout', v)}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="horizontal">Horizontal</SelectItem>
                                <SelectItem value="vertical">Vertical</SelectItem>
                                <SelectItem value="dropdown">Dropdown</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            );

        // ==================== SEARCH BLOCK ====================
        case 'search':
        case 'searchBlock':
            return (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Placeholder Text</Label>
                        <Input value={block.placeholder || ''} onChange={(e) => onUpdate(index, 'placeholder', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Search Scope</Label>
                        <Select value={block.scope || 'all'} onValueChange={(v) => onUpdate(index, 'scope', v)}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Content</SelectItem>
                                <SelectItem value="services">Services</SelectItem>
                                <SelectItem value="products">Products</SelectItem>
                                <SelectItem value="blogs">Blogs</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            );

        // ==================== PRODUCTS LIST BLOCK ====================
        case 'productsList':
        case 'productsListBlock':
            return (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Heading</Label>
                        <Input value={block.heading || ''} onChange={(e) => onUpdate(index, 'heading', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Limit</Label>
                        <Input type="number" value={block.limit || 12} onChange={(e) => onUpdate(index, 'limit', parseInt(e.target.value) || 12)} />
                    </div>
                </div>
            );

        // ==================== PRODUCT GRID BLOCK ====================
        case 'productGrid':
        case 'productGridBlock':
            return (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Heading</Label>
                        <Input value={block.heading || ''} onChange={(e) => onUpdate(index, 'heading', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Columns</Label>
                        <Select value={block.columns || '4'} onValueChange={(v) => onUpdate(index, 'columns', v)}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="2">2 Columns</SelectItem>
                                <SelectItem value="3">3 Columns</SelectItem>
                                <SelectItem value="4">4 Columns</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            );

        // ==================== PRODUCT DETAIL BLOCK ====================
        case 'productDetail':
        case 'productDetailBlock':
            return (
                <div className="space-y-4">
                    <div className="p-3 bg-gray-50 rounded text-sm text-gray-600">
                        Product Detail block automatically displays selected product's full information.
                    </div>
                </div>
            );

        // ==================== TRACK ORDER BLOCK ====================
        case 'trackOrder':
        case 'trackOrderBlock':
            return (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Heading</Label>
                        <Input value={block.heading || 'Track Your Order'} onChange={(e) => onUpdate(index, 'heading', e.target.value)} />
                    </div>
                </div>
            );

        // ==================== SECTION BLOCK (Nested) ====================
        case 'section':
        case 'sectionBlock':
            // Determine grid columns based on layout
            let gridClass = 'grid-cols-1';
            let colCount = 1;
            if (block.layout === '2') { gridClass = 'grid-cols-2'; colCount = 2; }
            if (block.layout === '3') { gridClass = 'grid-cols-3'; colCount = 3; }
            if (block.layout === '4') { gridClass = 'grid-cols-4'; colCount = 4; }
            if (block.layout === '1-2') { gridClass = 'grid-cols-[1fr_2fr]'; colCount = 2; }
            if (block.layout === '2-1') { gridClass = 'grid-cols-[2fr_1fr]'; colCount = 2; }

            return (
                <div className="space-y-6">
                    {/* Settings Header */}
                    {/* Settings & Layout */}
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Section Title</Label>
                                <Input value={block.title || ''} onChange={(e) => onUpdate(index, 'title', e.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label>Layout</Label>
                                <Select value={block.layout || '1'} onValueChange={(v) => onUpdate(index, 'layout', v)}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="1">Single Column</SelectItem>
                                        <SelectItem value="2">Two Columns (50/50)</SelectItem>
                                        <SelectItem value="3">Three Columns (33/33/33)</SelectItem>
                                        <SelectItem value="4">Four Columns (25/25/25/25)</SelectItem>
                                        <SelectItem value="1-2">Left Sidebar (1/3 - 2/3)</SelectItem>
                                        <SelectItem value="2-1">Right Sidebar (2/3 - 1/3)</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <BlockSettingsEditor
                            settings={block.settings}
                            onUpdate={(k, v) => handleGroupUpdate('settings', k, v)}
                        />
                    </div>

                    {/* Columns Editor */}
                    <div className={`grid ${gridClass} gap-4`}>
                        {Array.from({ length: colCount }).map((_, colIdx) => {
                            const columnData = block.columns?.[colIdx] || { content: [] };
                            const blocks = columnData.content || [];

                            return (
                                <div key={colIdx} className="border-2 border-dashed border-gray-200 rounded-lg p-3 bg-gray-50/50 min-h-[200px] flex flex-col">
                                    <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 text-center">
                                        Column {colIdx + 1}
                                    </div>

                                    {/* Nested Blocks List */}
                                    <div className="space-y-3 flex-1">
                                        {blocks.map((childBlock: any, childIdx: number) => (
                                            <div key={childBlock.id || childIdx} className="bg-white rounded border shadow-sm group relative">
                                                {/* Header / Dragger */}
                                                <div className="p-2 border-b flex items-center justify-between bg-gray-50 rounded-t">
                                                    <span className="text-xs font-semibold capitalize text-gray-600">
                                                        {childBlock.blockType?.replace(/([A-Z])/g, ' $1').trim()}
                                                    </span>
                                                    <div className="flex gap-1">
                                                        <Button variant="ghost" size="icon" className="h-6 w-6 text-red-400 hover:text-red-500 hover:bg-red-50" onClick={() => handleRemoveNested(colIdx, childIdx)}>
                                                            <Trash2 className="w-3 h-3" />
                                                        </Button>
                                                    </div>
                                                </div>
                                                {/* Expanded Content (Always expanded for now or simpler view) */}
                                                <div className="p-3">
                                                    <BlockFields
                                                        block={childBlock}
                                                        index={childIdx}
                                                        // Pass specialized updater that knows the path
                                                        onUpdate={(idx, f, v) => handleNestedUpdate(colIdx, idx, f, v)}
                                                        services={services}
                                                        staff={staff}
                                                        categories={categories}
                                                        packages={packages}
                                                        products={products}
                                                        reviews={reviews}
                                                        // Deep recursion for add? Section-in-Section?
                                                        // For now, prevent infinite deep adding unless we pass a deeply nested handler.
                                                        // We can just omit onAddNested to disable adding blocks inside blocks inside blocks for MVP availability.
                                                        // or we can pass a composed handler.
                                                        onAddNested={undefined}
                                                    />
                                                </div>
                                            </div>
                                        ))}

                                        {/* Add Button */}
                                        <Button
                                            variant="outline"
                                            className="w-full border-dashed text-gray-500 hover:text-primary hover:border-primary hover:bg-primary/5"
                                            onClick={() => onAddNested && onAddNested(colIdx)}
                                        >
                                            <Plus className="w-4 h-4 mr-2" />
                                            Add Element
                                        </Button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            );


        // ==================== TEAM BLOCK ====================
        case 'team':
        case 'teamBlock':
            return (
                <div className="space-y-6">
                    <div className="p-3 bg-blue-50 text-blue-800 rounded text-sm mb-4">
                        Add groups to organize your team (e.g. "Management", "Stylists").
                    </div>
                    {/* Groups List */}
                    <div className="space-y-4">
                        {(block.groups || []).map((group: any, groupIndex: number) => (
                            <div key={groupIndex} className="border rounded-lg p-4 bg-gray-50/50 space-y-4 relative group">
                                <div className="absolute right-2 top-2">
                                    <Button variant="ghost" size="icon" className="h-6 w-6 text-red-400 hover:text-red-500 hover:bg-red-50" onClick={() => removeItem('groups', groupIndex)}>
                                        <Trash2 className="w-3 h-3" />
                                    </Button>
                                </div>
                                <div className="grid grid-cols-2 gap-4 pr-8">
                                    <div className="space-y-2">
                                        <Label>Group Title</Label>
                                        <Input
                                            value={group.title || ''}
                                            placeholder="e.g. Founders"
                                            onChange={(e) => handleArrayUpdate('groups', groupIndex, 'title', e.target.value)}
                                            className="bg-white"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Layout</Label>
                                        <Select
                                            value={group.layout || '4'}
                                            onValueChange={(v) => handleArrayUpdate('groups', groupIndex, 'layout', v)}
                                        >
                                            <SelectTrigger className="bg-white"><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="1">Full Width (1 Col)</SelectItem>
                                                <SelectItem value="2">2 Columns</SelectItem>
                                                <SelectItem value="3">3 Columns</SelectItem>
                                                <SelectItem value="4">4 Columns</SelectItem>
                                                <SelectItem value="5">5 Columns</SelectItem>
                                                <SelectItem value="6">6 Columns</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                {/* Members Selection */}
                                <div className="space-y-2">
                                    <Label>Members</Label>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                        {(group.members || []).map((memberId: string | any, memberIndex: number) => {
                                            // Handle both ID string or object populate
                                            const id = typeof memberId === 'string' ? memberId : memberId?.id;
                                            const staffMember = staff.find(s => s.id === id);
                                            return (
                                                <div key={memberIndex} className="flex items-center justify-between bg-white p-2 rounded border text-sm">
                                                    <span className="truncate font-medium">{staffMember?.name || 'Unknown Staff'}</span>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-5 w-5 ml-1 text-gray-400 hover:text-red-500"
                                                        onClick={() => {
                                                            const newMembers = [...(group.members || [])];
                                                            newMembers.splice(memberIndex, 1);
                                                            handleArrayUpdate('groups', groupIndex, 'members', newMembers);
                                                        }}
                                                    >
                                                        <Trash2 className="w-3 h-3" />
                                                    </Button>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    <Select onValueChange={(v) => {
                                        const newMembers = [...(group.members || [])];
                                        // Avoid duplicates
                                        if (!newMembers.some((m: any) => (typeof m === 'string' ? m : m.id) === v)) {
                                            newMembers.push(v);
                                            handleArrayUpdate('groups', groupIndex, 'members', newMembers);
                                        }
                                    }}>
                                        <SelectTrigger className="mt-2 bg-white w-full"><SelectValue placeholder="Add Member..." /></SelectTrigger>
                                        <SelectContent>
                                            {staff.map(s => (
                                                <SelectItem key={s.id} value={s.id}>{s.name} - {s.position}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        ))}
                    </div>
                    <Button variant="outline" onClick={() => addItem('groups', { title: 'New Group', layout: '4', members: [] })}>
                        <Plus className="w-4 h-4 mr-2" /> Add Group
                    </Button>
                </div>
            );

        // ==================== FACILITIES BLOCK ====================
        case 'facilities':
        case 'facilitiesBlock':
            return (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Heading</Label>
                        <Input value={block.heading || ''} onChange={(e) => onUpdate(index, 'heading', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Subheading</Label>
                        <Textarea value={block.subheading || ''} onChange={(e) => onUpdate(index, 'subheading', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Layout</Label>
                        <Select value={block.layout || 'grid'} onValueChange={(v) => onUpdate(index, 'layout', v)}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="grid">Grid</SelectItem>
                                <SelectItem value="carousel">Carousel</SelectItem>
                                <SelectItem value="list">List</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            );

        // ==================== DEFAULT FALLBACK ====================
        default:
            return (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Title / Heading</Label>
                        <Input value={block.title || block.heading || ''} onChange={(e) => {
                            if ('heading' in block) onUpdate(index, 'heading', e.target.value);
                            else onUpdate(index, 'title', e.target.value);
                        }} />
                    </div>
                    {(block.description !== undefined || block.subheading !== undefined || block.subtitle !== undefined) && (
                        <div className="space-y-2">
                            <Label>Description / Subheading</Label>
                            <Textarea value={block.description || block.subheading || block.subtitle || ''} onChange={(e) => {
                                if ('subheading' in block) onUpdate(index, 'subheading', e.target.value);
                                else if ('subtitle' in block) onUpdate(index, 'subtitle', e.target.value);
                                else onUpdate(index, 'description', e.target.value);
                            }} />
                        </div>
                    )}
                    <div className="p-2 bg-blue-50 text-xs text-blue-700 rounded">
                        Block type: <b>{block.blockType}</b>. Using generic editor.
                    </div>
                </div>
            );
    }
}

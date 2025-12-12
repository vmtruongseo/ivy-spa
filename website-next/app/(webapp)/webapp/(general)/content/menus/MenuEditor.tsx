'use client'

import React, { useState, useEffect } from 'react';
import { Navigation, Page } from '@/payload-types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { Save, ArrowLeft, Plus, Trash2, MoveUp, MoveDown, Globe, LayoutGrid, Link as LinkIcon, FileText } from 'lucide-react';
import Link from 'next/link';
import { createMenu, updateMenu, getPages } from './actions';

interface MenuEditorProps {
  initialData?: any; // Using any to handle localized structure { en: ..., vi: ... }
  mode: 'create' | 'edit';
}

type Locale = 'en' | 'vi';

export default function MenuEditor({ initialData, mode }: MenuEditorProps) {
  const [formData, setFormData] = useState<any>(initialData || {
    title: '',
    location: 'header',
    items: [],
  });
  const [activeLocale, setActiveLocale] = useState<Locale>('vi');
  const [isSaving, setIsSaving] = useState(false);
  const [pages, setPages] = useState<Page[]>([]);
  const router = useRouter();

  useEffect(() => {
    getPages().then((res) => {
      if (res.success && res.data) {
        setPages(res.data as Page[]);
      }
    });
  }, []);

  // Helper to get localized value
  const getLoc = (field: any, locale: Locale = activeLocale) => {
    if (!field) return '';
    if (typeof field === 'string') return field;
    // Try requested locale, then 'vi', then 'en', then first available key
    return field[locale] || field['vi'] || field['en'] || Object.values(field)[0] || '';
  };

  // Helper to set localized value
  const setLoc = (obj: any, field: string, value: string, locale: Locale = activeLocale) => {
    const current = obj[field] || {};
    if (typeof current === 'string') {
      // Convert string to object if it was a string (shouldn't happen with correct init)
      return { ...obj, [field]: { [locale]: value } };
    }
    return { ...obj, [field]: { ...current, [locale]: value } };
  };

  const handleChange = (field: string, value: any) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleAddItem = () => {
    const newItems = [...(formData.items || [])];
    newItems.push({
      label: { en: 'New Item', vi: 'Mục mới' },
      type: 'link',
      url: '#',
    });
    handleChange('items', newItems);
  };

  const handleRemoveItem = (index: number) => {
    const newItems = [...(formData.items || [])];
    newItems.splice(index, 1);
    handleChange('items', newItems);
  };

  const handleUpdateItem = (index: number, field: string, value: any, isLocalized = false) => {
    const newItems = [...(formData.items || [])];
    let newItem = { ...newItems[index] };

    if (field === 'type') {
      // Initialize structures when switching types
      if (value === 'mega-menu' && !newItem.megaMenu) {
        newItem.megaMenu = { columns: [], featured: { enabled: false } };
      }
      if (value === 'sub-menu' && !newItem.children) {
        newItem.children = [];
      }
    }

    if (isLocalized) {
      newItem = setLoc(newItem, field, value);
    } else {
      newItem = { ...newItem, [field]: value };
    }

    newItems[index] = newItem;
    handleChange('items', newItems);
  };

  const handleMoveItem = (index: number, direction: 'up' | 'down') => {
    const items = formData.items || [];
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === items.length - 1)
    ) {
      return;
    }

    const newItems = [...items];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    [newItems[index], newItems[targetIndex]] = [newItems[targetIndex], newItems[index]];
    handleChange('items', newItems);
  };

  // Mega Menu Handlers
  const handleUpdateMegaMenu = (itemIndex: number, field: string, value: any) => {
    const newItems = [...(formData.items || [])];
    const item = newItems[itemIndex];
    const megaMenu = item.megaMenu || {};
    
    newItems[itemIndex] = {
      ...item,
      megaMenu: { ...megaMenu, [field]: value }
    };
    handleChange('items', newItems);
  };

  const handleAddColumn = (itemIndex: number) => {
    const newItems = [...(formData.items || [])];
    const item = newItems[itemIndex];
    const megaMenu = item.megaMenu || {};
    const columns = megaMenu.columns || [];
    
    columns.push({
      title: { en: 'New Column', vi: 'Cột mới' },
      items: []
    });

    newItems[itemIndex] = {
      ...item,
      megaMenu: { ...megaMenu, columns }
    };
    handleChange('items', newItems);
  };

  const handleUpdateColumn = (itemIndex: number, colIndex: number, field: string, value: any, isLocalized = false) => {
    const newItems = [...(formData.items || [])];
    const item = newItems[itemIndex];
    const columns = [...(item.megaMenu?.columns || [])];
    
    if (isLocalized) {
      columns[colIndex] = setLoc(columns[colIndex], field, value);
    } else {
      columns[colIndex] = { ...columns[colIndex], [field]: value };
    }

    newItems[itemIndex] = {
      ...item,
      megaMenu: { ...item.megaMenu, columns }
    };
    handleChange('items', newItems);
  };

  const handleAddColumnItem = (itemIndex: number, colIndex: number) => {
    const newItems = [...(formData.items || [])];
    const item = newItems[itemIndex];
    const columns = [...(item.megaMenu?.columns || [])];
    const colItems = columns[colIndex].items || [];

    colItems.push({
      label: { en: 'Link', vi: 'Liên kết' },
      type: 'link',
      url: '#'
    });

    columns[colIndex] = { ...columns[colIndex], items: colItems };
    newItems[itemIndex] = {
      ...item,
      megaMenu: { ...item.megaMenu, columns }
    };
    handleChange('items', newItems);
  };

  const handleUpdateColumnItem = (itemIndex: number, colIndex: number, subItemIndex: number, field: string, value: any, isLocalized = false) => {
    const newItems = [...(formData.items || [])];
    const item = newItems[itemIndex];
    const columns = [...(item.megaMenu?.columns || [])];
    const colItems = [...(columns[colIndex].items || [])];

    if (isLocalized) {
      colItems[subItemIndex] = setLoc(colItems[subItemIndex], field, value);
    } else {
      colItems[subItemIndex] = { ...colItems[subItemIndex], [field]: value };
    }

    columns[colIndex] = { ...columns[colIndex], items: colItems };
    newItems[itemIndex] = {
      ...item,
      megaMenu: { ...item.megaMenu, columns }
    };
    handleChange('items', newItems);
  };

  const handleRemoveColumnItem = (itemIndex: number, colIndex: number, subItemIndex: number) => {
    const newItems = [...(formData.items || [])];
    const item = newItems[itemIndex];
    const columns = [...(item.megaMenu?.columns || [])];
    const colItems = [...(columns[colIndex].items || [])];

    colItems.splice(subItemIndex, 1);

    columns[colIndex] = { ...columns[colIndex], items: colItems };
    newItems[itemIndex] = {
      ...item,
      megaMenu: { ...item.megaMenu, columns }
    };
    handleChange('items', newItems);
  };

  const handleUpdateFeatured = (itemIndex: number, field: string, value: any, isLocalized = false) => {
    const newItems = [...(formData.items || [])];
    const item = newItems[itemIndex];
    const megaMenu = item.megaMenu || {};
    const featured = megaMenu.featured || {};

    let newFeatured;
    if (isLocalized) {
      newFeatured = setLoc(featured, field, value);
    } else {
      newFeatured = { ...featured, [field]: value };
    }

    newItems[itemIndex] = {
      ...item,
      megaMenu: { ...megaMenu, featured: newFeatured }
    };
    handleChange('items', newItems);
  };

  // Sub Menu Handlers
  const handleAddSubItem = (itemIndex: number) => {
    const newItems = [...(formData.items || [])];
    const item = newItems[itemIndex];
    const children = item.children || [];
    
    children.push({
      label: { en: 'New Link', vi: 'Liên kết mới' },
      type: 'link',
      url: '#'
    });

    newItems[itemIndex] = { ...item, children };
    handleChange('items', newItems);
  };

  const handleUpdateSubItem = (itemIndex: number, subIndex: number, field: string, value: any, isLocalized = false) => {
    const newItems = [...(formData.items || [])];
    const item = newItems[itemIndex];
    const children = [...(item.children || [])];
    
    if (isLocalized) {
      children[subIndex] = setLoc(children[subIndex], field, value);
    } else {
      children[subIndex] = { ...children[subIndex], [field]: value };
    }

    newItems[itemIndex] = { ...item, children };
    handleChange('items', newItems);
  };

  const handleRemoveSubItem = (itemIndex: number, subIndex: number) => {
    const newItems = [...(formData.items || [])];
    const item = newItems[itemIndex];
    const children = [...(item.children || [])];
    
    children.splice(subIndex, 1);

    newItems[itemIndex] = { ...item, children };
    handleChange('items', newItems);
  };

  const handleSave = async () => {
    if (!formData.title) {
      toast.error('Title is required');
      return;
    }

    setIsSaving(true);
    try {
      let result;
      if (mode === 'create') {
        result = await createMenu(formData);
      } else {
        if (!formData.id) {
            toast.error('Menu ID is missing');
            return;
        }
        result = await updateMenu(formData.id, formData);
      }

      if (result.success) {
        toast.success(`Menu ${mode === 'create' ? 'created' : 'updated'} successfully`);
        router.push('/webapp/content/menus');
        router.refresh();
      } else {
        toast.error(result.error || `Failed to ${mode} menu`);
      }
    } catch (error) {
      toast.error('An error occurred');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/webapp/content/menus">
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </Button>
          <h1 className="text-2xl font-bold tracking-tight">
            {mode === 'create' ? 'New Menu' : `Edit Menu: ${formData.title}`}
          </h1>
        </div>
        <div className="flex gap-2 items-center">
          <Tabs value={activeLocale} onValueChange={(v) => setActiveLocale(v as Locale)} className="w-[200px]">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="en">English</TabsTrigger>
              <TabsTrigger value="vi">Tiếng Việt</TabsTrigger>
            </TabsList>
          </Tabs>
          <Button onClick={handleSave} disabled={isSaving}>
            <Save className="w-4 h-4 mr-2" />
            {isSaving ? 'Saving...' : 'Save Menu'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Menu Items ({activeLocale.toUpperCase()})</CardTitle>
              <Button size="sm" variant="outline" onClick={handleAddItem}>
                <Plus className="w-4 h-4 mr-2" />
                Add Item
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              <Accordion type="single" collapsible className="w-full">
                {(formData.items || []).map((item: any, index: number) => (
                  <AccordionItem key={index} value={`item-${index}`} className="border rounded-lg px-4 mb-4">
                    <div className="flex items-center py-2">
                      <div className="flex flex-col gap-1 mr-4">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0"
                          onClick={(e) => { e.stopPropagation(); handleMoveItem(index, 'up'); }}
                          disabled={index === 0}
                        >
                          <MoveUp className="w-3 h-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0"
                          onClick={(e) => { e.stopPropagation(); handleMoveItem(index, 'down'); }}
                          disabled={index === (formData.items?.length || 0) - 1}
                        >
                          <MoveDown className="w-3 h-3" />
                        </Button>
                      </div>
                      <AccordionTrigger className="flex-1 hover:no-underline py-2">
                        <span className="font-medium">{getLoc(item.label) || 'New Item'}</span>
                        <span className="ml-2 text-xs text-muted-foreground bg-gray-100 px-2 py-1 rounded">
                          {item.type}
                        </span>
                      </AccordionTrigger>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-500 hover:text-red-700 hover:bg-red-50 ml-2"
                        onClick={(e) => { e.stopPropagation(); handleRemoveItem(index); }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                    
                    <AccordionContent className="pt-4 pb-4 space-y-4 border-t">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Label ({activeLocale})</Label>
                          <Input
                            value={getLoc(item.label)}
                            onChange={(e) => handleUpdateItem(index, 'label', e.target.value, true)}
                            placeholder="Menu Label"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Type</Label>
                          <Select
                            value={item.type || 'link'}
                            onValueChange={(value) => handleUpdateItem(index, 'type', value)}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="link">Custom Link</SelectItem>
                              <SelectItem value="reference">Page Reference</SelectItem>
                              <SelectItem value="sub-menu">Sub-menu</SelectItem>
                              <SelectItem value="mega-menu">Mega Menu</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        {item.type !== 'mega-menu' && item.type !== 'sub-menu' && (
                          <div className="col-span-2 space-y-2">
                            <Label>URL / Reference</Label>
                            {item.type === 'reference' ? (
                              <Select
                                value={typeof item.reference === 'string' ? item.reference : (item.reference as any)?.id || ''}
                                onValueChange={(value) => handleUpdateItem(index, 'reference', value)}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Select a page" />
                                </SelectTrigger>
                                <SelectContent>
                                  {pages.map((page) => (
                                    <SelectItem key={page.id} value={page.id}>
                                      {page.title}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            ) : (
                              <Input
                                value={item.url || ''}
                                onChange={(e) => handleUpdateItem(index, 'url', e.target.value)}
                                placeholder="https://..."
                              />
                            )}
                          </div>
                        )}
                      </div>

                      {/* Sub Menu Editor */}
                      {item.type === 'sub-menu' && (
                        <div className="mt-6 space-y-6 border-t pt-6">
                          <div className="flex items-center justify-between">
                            <h3 className="text-sm font-semibold flex items-center">
                              <LinkIcon className="w-4 h-4 mr-2" />
                              Sub Menu Links
                            </h3>
                            <Button size="sm" variant="outline" onClick={() => handleAddSubItem(index)}>
                              Add Link
                            </Button>
                          </div>
                          
                          <div className="grid grid-cols-1 gap-4">
                            {(item.children || []).map((subItem: any, subIndex: number) => (
                              <Card key={subIndex} className="bg-gray-50/50">
                                <CardContent className="p-4 flex gap-4 items-end">
                                  <div className="flex-1 space-y-2">
                                    <Label>Label ({activeLocale})</Label>
                                    <Input
                                      value={getLoc(subItem.label)}
                                      onChange={(e) => handleUpdateSubItem(index, subIndex, 'label', e.target.value, true)}
                                      placeholder="Link Label"
                                    />
                                  </div>
                                  <div className="flex-1 space-y-2">
                                    <Label>URL</Label>
                                    <Input
                                      value={subItem.url || ''}
                                      onChange={(e) => handleUpdateSubItem(index, subIndex, 'url', e.target.value)}
                                      placeholder="/path"
                                    />
                                  </div>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="text-red-500 hover:text-red-700 hover:bg-red-50"
                                    onClick={() => handleRemoveSubItem(index, subIndex)}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </CardContent>
                              </Card>
                            ))}
                            {(item.children || []).length === 0 && (
                              <div className="text-center py-4 text-gray-500 text-sm">
                                No sub-menu links. Add one to start.
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Mega Menu Editor */}
                      {item.type === 'mega-menu' && (
                        <div className="mt-6 space-y-6 border-t pt-6">
                          <div className="flex items-center justify-between">
                            <h3 className="text-sm font-semibold flex items-center">
                              <LayoutGrid className="w-4 h-4 mr-2" />
                              Mega Menu Columns
                            </h3>
                            <Button size="sm" variant="outline" onClick={() => handleAddColumn(index)}>
                              Add Column
                            </Button>
                          </div>
                          
                          <div className="grid grid-cols-1 gap-4">
                            {(item.megaMenu?.columns || []).map((col: any, colIndex: number) => (
                              <Card key={colIndex} className="bg-gray-50/50">
                                <CardContent className="p-4 space-y-4">
                                  <div className="space-y-2">
                                    <Label>Column Title ({activeLocale})</Label>
                                    <Input
                                      value={getLoc(col.title)}
                                      onChange={(e) => handleUpdateColumn(index, colIndex, 'title', e.target.value, true)}
                                      placeholder="Column Title"
                                    />
                                  </div>
                                  
                                  <div className="space-y-2">
                                    <Label className="text-xs text-muted-foreground">Column Links</Label>
                                    {(col.items || []).map((subItem: any, subIndex: number) => (
                                      <div key={subIndex} className="flex gap-2 items-center">
                                        <Input
                                          className="flex-1 h-8 text-sm"
                                          value={getLoc(subItem.label)}
                                          onChange={(e) => handleUpdateColumnItem(index, colIndex, subIndex, 'label', e.target.value, true)}
                                          placeholder="Label"
                                        />
                                        <Input
                                          className="flex-1 h-8 text-sm"
                                          value={subItem.url || ''}
                                          onChange={(e) => handleUpdateColumnItem(index, colIndex, subIndex, 'url', e.target.value)}
                                          placeholder="URL"
                                        />
                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          className="h-8 w-8 p-0 text-red-500"
                                          onClick={() => handleRemoveColumnItem(index, colIndex, subIndex)}
                                        >
                                          <Trash2 className="w-3 h-3" />
                                        </Button>
                                      </div>
                                    ))}
                                    <Button size="sm" variant="ghost" className="text-xs" onClick={() => handleAddColumnItem(index, colIndex)}>
                                      <Plus className="w-3 h-3 mr-1" /> Add Link
                                    </Button>
                                  </div>
                                </CardContent>
                              </Card>
                            ))}
                          </div>

                          <div className="border-t pt-4 space-y-4">
                            <div className="flex items-center justify-between">
                              <h3 className="text-sm font-semibold flex items-center">
                                <FileText className="w-4 h-4 mr-2" />
                                Featured Content
                              </h3>
                              <Switch
                                checked={item.megaMenu?.featured?.enabled || false}
                                onCheckedChange={(checked) => handleUpdateFeatured(index, 'enabled', checked)}
                              />
                            </div>

                            {item.megaMenu?.featured?.enabled && (
                              <div className="grid grid-cols-1 gap-4 p-4 bg-gray-50 rounded-lg">
                                <div className="space-y-2">
                                  <Label>Featured Title ({activeLocale})</Label>
                                  <Input
                                    value={getLoc(item.megaMenu?.featured?.title)}
                                    onChange={(e) => handleUpdateFeatured(index, 'title', e.target.value, true)}
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label>Description ({activeLocale})</Label>
                                  <Textarea
                                    value={getLoc(item.megaMenu?.featured?.description)}
                                    onChange={(e) => handleUpdateFeatured(index, 'description', e.target.value, true)}
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label>Image ID (Media)</Label>
                                  <Input
                                    value={item.megaMenu?.featured?.image || ''}
                                    onChange={(e) => handleUpdateFeatured(index, 'image', e.target.value)}
                                    placeholder="Paste Media ID here"
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label>Link URL</Label>
                                  <Input
                                    value={item.megaMenu?.featured?.link || ''}
                                    onChange={(e) => handleUpdateFeatured(index, 'link', e.target.value)}
                                  />
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
              
              {(formData.items || []).length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No menu items. Click "Add Item" to start.
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Title ({activeLocale})</Label>
                <Input
                  value={getLoc(formData.title)}
                  onChange={(e) => {
                    const newTitle = setLoc(formData, 'title', e.target.value);
                    setFormData(newTitle);
                  }}
                  placeholder="Menu Title"
                />
              </div>
              <div className="space-y-2">
                <Label>Location</Label>
                <Select
                  value={formData.location || 'header'}
                  onValueChange={(value) => handleChange('location', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="header">Main Header</SelectItem>
                    <SelectItem value="footer-1">Footer Column 1</SelectItem>
                    <SelectItem value="footer-2">Footer Column 2</SelectItem>
                    <SelectItem value="footer-3">Footer Column 3</SelectItem>
                    <SelectItem value="mobile">Mobile Sidebar</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

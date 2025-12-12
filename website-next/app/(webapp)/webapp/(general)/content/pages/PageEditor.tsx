'use client'

import React, { useState, useEffect } from 'react';
import { Page, Service, Media } from '@/payload-types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { Save, ArrowLeft, Plus, Trash2, MoveUp, MoveDown, ChevronDown, ChevronUp } from 'lucide-react';
import Link from 'next/link';
import { createPage, updatePage, getServices } from './actions';
import MediaPicker from '../media/_components/MediaPicker';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface PageEditorProps {
  initialData?: Partial<Page>;
  initialDataEn?: Partial<Page>;
  mode: 'create' | 'edit';
}

export default function PageEditor({ initialData, initialDataEn, mode }: PageEditorProps) {
  const [activeLocale, setActiveLocale] = useState<'vi' | 'en'>('vi');
  
  // State for Vietnamese data
  const [formDataVi, setFormDataVi] = useState<Partial<Page>>(initialData || {
    title: '',
    slug: '',
    layout: [],
  });

  // State for English data
  const [formDataEn, setFormDataEn] = useState<Partial<Page>>(initialDataEn || {
    title: '',
    slug: '',
    layout: [],
  });

  // Helper to get current form data based on active locale
  const formData = activeLocale === 'vi' ? formDataVi : formDataEn;
  
  // Helper to set current form data
  const setFormData = (newData: Partial<Page>) => {
    if (activeLocale === 'vi') {
      setFormDataVi(newData);
    } else {
      setFormDataEn(newData);
    }
  };

  const [isSaving, setIsSaving] = useState(false);
  const [services, setServices] = useState<Service[]>([]);
  const [expandedBlock, setExpandedBlock] = useState<number | null>(null);
  const router = useRouter();

  useEffect(() => {
    getServices().then((res) => {
      if (res.success && res.data) {
        setServices(res.data as Service[]);
      }
    });
  }, []);

  const handleChange = (field: keyof Page, value: any) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      if (mode === 'create') {
        // Create VI first
        const resVi = await createPage(formDataVi, 'vi');
        if (resVi.success && resVi.data) {
          // Then update EN if provided
          if (formDataEn.title) {
            await updatePage(resVi.data.id, formDataEn, 'en');
          }
          toast.success('Page created successfully');
          router.push('/webapp/content/pages');
        } else {
          toast.error('Failed to create page');
        }
      } else {
        // Update both
        const p1 = updatePage(formDataVi.id!, formDataVi, 'vi');
        const p2 = updatePage(formDataVi.id!, formDataEn, 'en');
        
        const [res1, res2] = await Promise.all([p1, p2]);
        
        if (res1.success && res2.success) {
          toast.success('Page updated successfully');
          router.refresh();
        } else {
          toast.error('Failed to update page');
        }
      }
    } catch (error) {
      toast.error('An error occurred');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddBlock = (type: string) => {
    const newLayout = [...(formData.layout || [])];
    let newBlock: any = { blockType: type };

    if (type === 'hero') {
      newBlock = { ...newBlock, heading: 'New Hero', subheading: '', backgroundImage: null };
    } else if (type === 'content') {
      // Simplified content structure for now
      newBlock = { ...newBlock, content: { root: { type: 'root', children: [{ type: 'paragraph', children: [{ type: 'text', text: 'Content goes here' }] }] } } };
    } else if (type === 'gallery') {
      newBlock = { ...newBlock, heading: 'Gallery', images: [] };
    } else if (type === 'cta') {
      newBlock = { ...newBlock, heading: 'Call to Action', buttonText: 'Click Me', buttonLink: '#' };
    } else if (type === 'serviceGrid') {
      newBlock = { ...newBlock, heading: 'Our Services', services: [] };
    } else if (type === 'heroSlider') {
      newBlock = { ...newBlock, slides: [] };
    } else if (type === 'socialProof') {
      newBlock = { ...newBlock, stats: [] };
    } else if (type === 'about') {
      newBlock = { ...newBlock, title: 'About Us', content: '' };
    } else if (type === 'serviceMatrix') {
      newBlock = { ...newBlock, categories: [] };
    } else if (type === 'bestSeller') {
      newBlock = { ...newBlock, title: 'Best Sellers', limit: 6 };
    } else if (type === 'whyChooseUs') {
      newBlock = { ...newBlock, features: [] };
    } else if (type === 'aboutIntro') {
      newBlock = { ...newBlock, title: 'Welcome', description: '' };
    } else if (type === 'timeline') {
      newBlock = { ...newBlock, events: [] };
    } else if (type === 'contactHero') {
      newBlock = { ...newBlock, title: 'Contact Us' };
    } else if (type === 'contactLocations') {
      newBlock = { ...newBlock, locations: [] };
    } else if (type === 'testimonials') {
      newBlock = { ...newBlock, title: 'What Clients Say' };
    } else if (type === 'blogPreview') {
      newBlock = { ...newBlock, title: 'Latest News', limit: 3 };
    } else if (type === 'faq') {
      newBlock = { ...newBlock, title: 'FAQ', faqs: [] };
    } else if (type === 'certificates') {
      newBlock = { ...newBlock, title: 'Our Certificates' };
    } else if (type === 'process') {
      newBlock = { ...newBlock, steps: [] };
    } else if (type === 'team') {
      newBlock = { ...newBlock, title: 'Our Team' };
    } else if (type === 'pricing') {
      newBlock = { ...newBlock, title: 'Pricing' };
    } else if (type === 'promotions') {
      newBlock = { ...newBlock, title: 'Special Offers' };
    } else if (type === 'featuredPackages') {
      newBlock = { ...newBlock, title: 'Featured Packages' };
    } else if (type === 'reviewsHub') {
      newBlock = { ...newBlock, title: 'Reviews' };
    } else if (type === 'beautyJourneys') {
      newBlock = { ...newBlock, title: 'Beauty Journeys' };
    } else if (type === 'serviceSearch') {
      newBlock = { ...newBlock, title: 'Find Your Service' };
    } else if (type === 'newsletter') {
      newBlock = { ...newBlock, title: 'Subscribe' };
    } else if (type === 'packagesList') {
      newBlock = { ...newBlock, title: 'Our Packages' };
    }

    newLayout.push(newBlock);
    handleChange('layout', newLayout);
    setExpandedBlock(newLayout.length - 1);
  };

  const handleRemoveBlock = (index: number) => {
    const newLayout = [...(formData.layout || [])];
    newLayout.splice(index, 1);
    handleChange('layout', newLayout);
    setExpandedBlock(null);
  };

  const handleMoveBlock = (index: number, direction: 'up' | 'down') => {
    const layout = formData.layout || [];
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === layout.length - 1)
    ) {
      return;
    }
    const newLayout = [...layout];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    [newLayout[index], newLayout[targetIndex]] = [newLayout[targetIndex], newLayout[index]];
    handleChange('layout', newLayout);
    if (expandedBlock === index) setExpandedBlock(targetIndex);
    else if (expandedBlock === targetIndex) setExpandedBlock(index);
  };

  const handleUpdateBlock = (index: number, field: string, value: any) => {
    const newLayout = [...(formData.layout || [])];
    // @ts-ignore
    newLayout[index] = { ...newLayout[index], [field]: value };
    handleChange('layout', newLayout);
  };

  const renderFormContent = () => (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Page Details ({activeLocale.toUpperCase()})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Page Title</Label>
              <Input 
                value={formData.title || ''} 
                onChange={(e) => handleChange('title', e.target.value)} 
                placeholder="e.g. About Us"
              />
            </div>
            <div className="space-y-2">
              <Label>URL Slug</Label>
              <Input 
                value={formData.slug || ''} 
                onChange={(e) => handleChange('slug', e.target.value)} 
                placeholder="e.g. about-us"
              />
              <p className="text-xs text-muted-foreground">
                The URL path for this page. Example: /about-us
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Content Blocks ({activeLocale.toUpperCase()})</h2>
            <div className="flex gap-2">
              <Select onValueChange={handleAddBlock}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Add Block" />
                </SelectTrigger>
                <SelectContent className="max-h-[300px]">
                  <SelectItem value="hero">Hero Section</SelectItem>
                  <SelectItem value="content">Rich Text Content</SelectItem>
                  <SelectItem value="serviceGrid">Service Grid</SelectItem>
                  <SelectItem value="gallery">Image Gallery</SelectItem>
                  <SelectItem value="cta">Call to Action</SelectItem>
                  <SelectItem value="heroSlider">Hero Slider</SelectItem>
                  <SelectItem value="socialProof">Social Proof</SelectItem>
                  <SelectItem value="about">About Section</SelectItem>
                  <SelectItem value="serviceMatrix">Service Matrix</SelectItem>
                  <SelectItem value="bestSeller">Best Sellers</SelectItem>
                  <SelectItem value="whyChooseUs">Why Choose Us</SelectItem>
                  <SelectItem value="aboutIntro">About Intro</SelectItem>
                  <SelectItem value="timeline">Timeline</SelectItem>
                  <SelectItem value="contactHero">Contact Hero</SelectItem>
                  <SelectItem value="contactLocations">Contact Locations</SelectItem>
                  <SelectItem value="testimonials">Testimonials</SelectItem>
                  <SelectItem value="blogPreview">Blog Preview</SelectItem>
                  <SelectItem value="faq">FAQ List</SelectItem>
                  <SelectItem value="certificates">Certificates</SelectItem>
                  <SelectItem value="process">Process Steps</SelectItem>
                  <SelectItem value="team">Team Grid</SelectItem>
                  <SelectItem value="pricing">Pricing Table</SelectItem>
                  <SelectItem value="promotions">Promotions</SelectItem>
                  <SelectItem value="featuredPackages">Featured Packages</SelectItem>
                  <SelectItem value="reviewsHub">Reviews Hub</SelectItem>
                  <SelectItem value="beautyJourneys">Beauty Journeys</SelectItem>
                  <SelectItem value="serviceSearch">Service Search</SelectItem>
                  <SelectItem value="newsletter">Newsletter</SelectItem>
                  <SelectItem value="packagesList">Packages List</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-4">
            {formData.layout?.map((block: any, index: number) => (
              <Card key={index} className="relative group">
                <div className="absolute right-4 top-4 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                  <Button variant="ghost" size="icon" onClick={() => handleMoveBlock(index, 'up')} disabled={index === 0}>
                    <MoveUp className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleMoveBlock(index, 'down')} disabled={index === (formData.layout?.length || 0) - 1}>
                    <MoveDown className="w-4 h-4" />
                  </Button>
                  <Button variant="destructive" size="icon" onClick={() => handleRemoveBlock(index)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
                
                <CardHeader className="cursor-pointer hover:bg-gray-50 transition-colors" onClick={() => setExpandedBlock(expandedBlock === index ? null : index)}>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base font-medium capitalize flex items-center gap-2">
                      {block.blockType.replace(/([A-Z])/g, ' $1').trim()}
                      {expandedBlock === index ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </CardTitle>
                  </div>
                </CardHeader>
                
                {expandedBlock === index && (
                  <CardContent className="space-y-4 border-t pt-4">
                    {block.blockType === 'hero' && (
                      <>
                        <div className="space-y-2">
                          <Label>Heading</Label>
                          <Input value={block.heading || ''} onChange={(e) => handleUpdateBlock(index, 'heading', e.target.value)} />
                        </div>
                        <div className="space-y-2">
                          <Label>Subheading</Label>
                          <Input value={block.subheading || ''} onChange={(e) => handleUpdateBlock(index, 'subheading', e.target.value)} />
                        </div>
                        <div className="space-y-2">
                          <Label>Background Image</Label>
                          <MediaPicker
                            value={block.backgroundImage}
                            onSelect={(media) => handleUpdateBlock(index, 'backgroundImage', media)}
                          />
                        </div>
                      </>
                    )}

                    {block.blockType === 'content' && (
                      <div className="space-y-2">
                        <Label>Content</Label>
                        <Textarea 
                            value={block.content?.root?.children?.[0]?.children?.[0]?.text || ''} 
                            onChange={(e) => {
                                const newContent = { root: { type: 'root', children: [{ type: 'paragraph', children: [{ type: 'text', text: e.target.value }] }] } };
                                handleUpdateBlock(index, 'content', newContent);
                            }}
                            rows={5}
                          />
                        <p className="text-xs text-gray-500">Rich text editing coming soon.</p>
                      </div>
                    )}

                    {block.blockType === 'gallery' && (
                      <>
                        <div className="space-y-2">
                          <Label>Heading</Label>
                          <Input value={block.heading || ''} onChange={(e) => handleUpdateBlock(index, 'heading', e.target.value)} />
                        </div>
                        <div className="space-y-2">
                          <Label>Images</Label>
                          <div className="grid grid-cols-3 gap-4">
                            {block.images?.map((img: any, imgIndex: number) => (
                              <div key={imgIndex} className="relative aspect-square bg-gray-100 rounded overflow-hidden">
                                <Button 
                                  variant="destructive" 
                                  size="icon" 
                                  className="absolute top-1 right-1 h-6 w-6"
                                  onClick={() => {
                                    const newImages = [...(block.images || [])];
                                    newImages.splice(imgIndex, 1);
                                    handleUpdateBlock(index, 'images', newImages);
                                  }}
                                >
                                  <Trash2 className="w-3 h-3" />
                                </Button>
                              </div>
                            ))}
                            <Button variant="outline" className="h-full aspect-square" onClick={() => {
                              toast.info('Gallery picker not implemented in this demo');
                            }}>
                              <Plus className="w-6 h-6" />
                            </Button>
                          </div>
                        </div>
                      </>
                    )}

                    {block.blockType === 'cta' && (
                      <>
                        <div className="space-y-2">
                          <Label>Heading</Label>
                          <Input value={block.heading || ''} onChange={(e) => handleUpdateBlock(index, 'heading', e.target.value)} />
                        </div>
                        <div className="space-y-2">
                          <Label>Subheading</Label>
                          <Input value={block.subheading || ''} onChange={(e) => handleUpdateBlock(index, 'subheading', e.target.value)} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                              <Label>Button Text</Label>
                              <Input value={block.buttonText || ''} onChange={(e) => handleUpdateBlock(index, 'buttonText', e.target.value)} />
                          </div>
                          <div className="space-y-2">
                              <Label>Button Link</Label>
                              <Input value={block.buttonLink || ''} onChange={(e) => handleUpdateBlock(index, 'buttonLink', e.target.value)} />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label>Background Image</Label>
                          <MediaPicker
                            value={block.backgroundImage}
                            onSelect={(media) => handleUpdateBlock(index, 'backgroundImage', media)}
                          />
                        </div>
                      </>
                    )}

                    {block.blockType === 'serviceGrid' && (
                      <>
                        <div className="space-y-2">
                          <Label>Heading</Label>
                          <Input value={block.heading || ''} onChange={(e) => handleUpdateBlock(index, 'heading', e.target.value)} />
                        </div>
                        <div className="space-y-2">
                          <Label>Description</Label>
                          <Textarea value={block.description || ''} onChange={(e) => handleUpdateBlock(index, 'description', e.target.value)} />
                        </div>
                        <div className="space-y-2">
                          <Label>Select Services</Label>
                          <div className="border rounded p-2 max-h-40 overflow-y-auto space-y-1">
                              {services.map(service => (
                                  <div key={service.id} className="flex items-center gap-2">
                                      <input 
                                          type="checkbox" 
                                          checked={(block.services || []).some((s: any) => (typeof s === 'string' ? s : s.id) === service.id)}
                                          onChange={(e) => {
                                              const currentServices = block.services || [];
                                              let newServices;
                                              if (e.target.checked) {
                                                  newServices = [...currentServices, service.id];
                                              } else {
                                                  newServices = currentServices.filter((s: any) => (typeof s === 'string' ? s : s.id) !== service.id);
                                              }
                                              handleUpdateBlock(index, 'services', newServices);
                                          }}
                                      />
                                      <span className="text-sm">{service.name}</span>
                                  </div>
                              ))}
                          </div>
                        </div>
                      </>
                    )}
                    
                    {/* Fallback for other blocks */}
                    {!['hero', 'content', 'gallery', 'cta', 'serviceGrid'].includes(block.blockType) && (
                      <div className="p-4 bg-yellow-50 text-yellow-800 rounded text-sm">
                        Editor for {block.blockType} is not fully implemented yet.
                      </div>
                    )}
                  </CardContent>
                )}
              </Card>
            ))}

            {(!formData.layout || formData.layout.length === 0) && (
              <div className="text-center py-12 border-2 border-dashed rounded-lg text-gray-500">
                No content blocks added yet.
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Publishing</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Status:</span>
              <span className="font-medium text-green-600">Published</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Last Updated:</span>
              <span className="font-medium">
                {formData.updatedAt ? new Date(formData.updatedAt).toLocaleDateString() : 'Never'}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/webapp/content/pages">
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              {mode === 'create' ? 'Create New Page' : 'Edit Page'}
            </h1>
            <p className="text-muted-foreground">
              {mode === 'create' ? 'Add a new page to your website.' : 'Update page content and layout.'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={handleSave} disabled={isSaving}>
            <Save className="w-4 h-4 mr-2" />
            {isSaving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>

      <Tabs value={activeLocale} onValueChange={(v) => setActiveLocale(v as 'vi' | 'en')} className="w-full">
        <TabsList className="grid w-[200px] grid-cols-2 mb-6">
          <TabsTrigger value="vi">Tiếng Việt</TabsTrigger>
          <TabsTrigger value="en">English</TabsTrigger>
        </TabsList>
        
        <TabsContent value="vi">
          {renderFormContent()}
        </TabsContent>
        
        <TabsContent value="en">
          {renderFormContent()}
        </TabsContent>
      </Tabs>
    </div>
  );
}

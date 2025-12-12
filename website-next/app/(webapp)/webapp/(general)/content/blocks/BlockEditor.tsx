'use client'

import React, { useState, useEffect } from 'react';
import { Block, Service } from '@/payload-types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { Save, ArrowLeft, Box, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { createBlock, updateBlock, getServices } from '@/app/(webapp)/webapp/(general)/content/blocks/actions';
import MediaPicker from '../media/_components/MediaPicker';

interface BlockEditorProps {
  initialData?: Partial<Block>;
  mode: 'create' | 'edit';
}

const BLOCK_TYPES = [
  { value: 'hero', label: 'Hero Section' },
  { value: 'content', label: 'Rich Content' },
  { value: 'gallery', label: 'Image Gallery' },
  { value: 'cta', label: 'Call to Action' },
  { value: 'serviceGrid', label: 'Service Grid' },
  { value: 'aboutIntro', label: 'About Intro' },
  { value: 'timeline', label: 'Timeline' },
  { value: 'contactHero', label: 'Contact Hero' },
  { value: 'contactLocations', label: 'Contact Locations' },
  { value: 'heroSlider', label: 'Hero Slider' },
  { value: 'bestSeller', label: 'Best Seller' },
  { value: 'serviceMatrix', label: 'Service Matrix' },
  { value: 'testimonials', label: 'Testimonials' },
  { value: 'blogPreview', label: 'Blog Preview' },
  { value: 'faq', label: 'FAQ' },
  { value: 'certificates', label: 'Certificates' },
  { value: 'socialProof', label: 'Social Proof' },
  { value: 'process', label: 'Process' },
  { value: 'whyChooseUs', label: 'Why Choose Us' },
  { value: 'about', label: 'About' },
  { value: 'team', label: 'Team' },
  { value: 'pricing', label: 'Pricing' },
  { value: 'promotions', label: 'Promotions' },
  { value: 'featuredPackages', label: 'Featured Packages' },
  { value: 'reviewsHub', label: 'Reviews Hub' },
  { value: 'beautyJourneys', label: 'Beauty Journeys' },
  { value: 'serviceSearch', label: 'Service Search' },
  { value: 'newsletter', label: 'Newsletter' },
  { value: 'packagesList', label: 'Packages List' },
];

export default function BlockEditor({ initialData, mode }: BlockEditorProps) {
  const [formData, setFormData] = useState<Partial<Block>>(initialData || {
    name: '',
    content: [],
  });
  const [isSaving, setIsSaving] = useState(false);
  const [services, setServices] = useState<Service[]>([]);
  const router = useRouter();

  useEffect(() => {
    const loadServices = async () => {
      const data = await getServices();
      setServices(data);
    };
    loadServices();
  }, []);

  const handleChange = (field: keyof Block, value: any) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleBlockTypeChange = (type: string) => {
    let newBlock: any = { blockType: type };

    // Initialize default values based on block type
    if (type === 'hero') {
      newBlock = { ...newBlock, heading: 'Welcome to IVY Spa', subheading: 'Luxury Medical Aesthetics' };
    } else if (type === 'content') {
      newBlock = { ...newBlock, content: { root: { type: 'root', children: [{ type: 'paragraph', children: [{ type: 'text', text: 'Enter content here...' }] }] } } };
    } else if (type === 'gallery') {
      newBlock = { ...newBlock, heading: 'Our Gallery', images: [] };
    } else if (type === 'cta') {
      newBlock = { ...newBlock, heading: 'Ready to Book?', buttonText: 'Book Now', buttonLink: '/booking' };
    } else if (type === 'serviceGrid') {
      newBlock = { ...newBlock, heading: 'Our Services', services: [] };
    } else if (type === 'heroSlider') {
      newBlock = { ...newBlock, slides: [] };
    } else if (type === 'socialProof') {
      newBlock = { ...newBlock, stats: [] };
    } else if (type === 'about') {
      newBlock = { ...newBlock, heading: 'About Us' };
    } else if (type === 'serviceMatrix') {
      newBlock = { ...newBlock, heading: 'Service Menu' };
    } else if (type === 'bestSeller') {
      newBlock = { ...newBlock, heading: 'Best Sellers', services: [] };
    } else if (type === 'whyChooseUs') {
      newBlock = { ...newBlock, heading: 'Why Choose Us', features: [] };
    } else if (type === 'aboutIntro') {
      newBlock = { ...newBlock, heading: 'Welcome' };
    } else if (type === 'timeline') {
      newBlock = { ...newBlock, events: [] };
    } else if (type === 'contactHero') {
      newBlock = { ...newBlock, heading: 'Contact Us' };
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

    handleChange('content', [newBlock]);
  };

  const handleUpdateBlock = (field: string, value: any) => {
    const currentBlock = formData.content?.[0] || {};
    const updatedBlock = { ...currentBlock, [field]: value };
    handleChange('content', [updatedBlock]);
  };

  const handleSave = async () => {
    if (!formData.name) {
      toast.error('Block Name is required');
      return;
    }

    if (!formData.content || formData.content.length === 0) {
      toast.error('Please select a block type');
      return;
    }

    setIsSaving(true);
    try {
      const result = mode === 'create' 
        ? await createBlock(formData)
        : await updateBlock(formData.id!, formData);

      if (result.success) {
        toast.success(`Block ${mode === 'create' ? 'created' : 'updated'} successfully`);
        router.push('/webapp/content/blocks');
        router.refresh();
      } else {
        toast.error(result.error || 'Failed to save block');
      }
    } catch (error) {
      toast.error('An error occurred');
    } finally {
      setIsSaving(false);
    }
  };

  const currentBlockType = formData.content?.[0]?.blockType;
  const block = (formData.content?.[0] || {}) as any;

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-20">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/webapp/content/blocks">
              <ArrowLeft className="w-5 h-5" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold font-playfair">
              {mode === 'create' ? 'New Reusable Block' : 'Edit Block'}
            </h1>
            <p className="text-gray-500">Create a block to reuse across pages.</p>
          </div>
        </div>
        <Button onClick={handleSave} disabled={isSaving} className="bg-ivy-primary hover:bg-ivy-primary/90">
          <Save className="w-4 h-4 mr-2" />
          {isSaving ? 'Saving...' : 'Save Block'}
        </Button>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Block Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Block Name</Label>
              <Input 
                id="name" 
                value={formData.name || ''} 
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="e.g., Homepage Hero, Contact Form CTA"
              />
            </div>

            <div className="space-y-2">
              <Label>Block Type</Label>
              <Select 
                value={currentBlockType} 
                onValueChange={handleBlockTypeChange}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a block type" />
                </SelectTrigger>
                <SelectContent className="max-h-[300px]">
                  {BLOCK_TYPES.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {currentBlockType && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Box className="w-5 h-5 text-ivy-primary" />
                {BLOCK_TYPES.find(t => t.value === currentBlockType)?.label} Configuration
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {block.blockType === 'hero' && (
                <>
                  <div className="space-y-2">
                    <Label>Heading</Label>
                    <Input value={block.heading || ''} onChange={(e) => handleUpdateBlock('heading', e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Subheading</Label>
                    <Input value={block.subheading || ''} onChange={(e) => handleUpdateBlock('subheading', e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Background Image</Label>
                    <MediaPicker
                      value={block.backgroundImage}
                      onSelect={(media) => handleUpdateBlock('backgroundImage', media)}
                    />
                  </div>
                </>
              )}

              {block.blockType === 'content' && (
                <div className="space-y-2">
                  <Label>Content (Simple Text for now)</Label>
                  <Textarea 
                    value={block.content?.root?.children?.[0]?.children?.[0]?.text || ''} 
                    onChange={(e) => {
                        const newContent = { root: { type: 'root', children: [{ type: 'paragraph', children: [{ type: 'text', text: e.target.value }] }] } };
                        handleUpdateBlock('content', newContent);
                    }}
                    rows={5}
                  />
                  <p className="text-xs text-gray-500">Rich text editing coming soon.</p>
                </div>
              )}

              {block.blockType === 'gallery' && (
                <div className="space-y-2">
                  <Label>Heading</Label>
                  <Input value={block.heading || ''} onChange={(e) => handleUpdateBlock('heading', e.target.value)} />
                  <Label>Images</Label>
                  <div className="grid grid-cols-2 gap-2">
                      <p className="text-sm text-gray-500">Gallery image management requires multi-select MediaPicker. Coming soon.</p>
                  </div>
                </div>
              )}

              {block.blockType === 'cta' && (
                <>
                  <div className="space-y-2">
                    <Label>Heading</Label>
                    <Input value={block.heading || ''} onChange={(e) => handleUpdateBlock('heading', e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Subheading</Label>
                    <Input value={block.subheading || ''} onChange={(e) => handleUpdateBlock('subheading', e.target.value)} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label>Button Text</Label>
                        <Input value={block.buttonText || ''} onChange={(e) => handleUpdateBlock('buttonText', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Button Link</Label>
                        <Input value={block.buttonLink || ''} onChange={(e) => handleUpdateBlock('buttonLink', e.target.value)} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Background Image</Label>
                    <MediaPicker
                      value={block.backgroundImage}
                      onSelect={(media) => handleUpdateBlock('backgroundImage', media)}
                    />
                  </div>
                </>
              )}

              {block.blockType === 'serviceGrid' && (
                <>
                  <div className="space-y-2">
                    <Label>Heading</Label>
                    <Input value={block.heading || ''} onChange={(e) => handleUpdateBlock('heading', e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Description</Label>
                    <Textarea value={block.description || ''} onChange={(e) => handleUpdateBlock('description', e.target.value)} />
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
                                        handleUpdateBlock('services', newServices);
                                    }}
                                />
                                <span className="text-sm">{service.name}</span>
                            </div>
                        ))}
                    </div>
                  </div>
                </>
              )}

              {block.blockType === 'socialProof' && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <Label>Stats</Label>
                    <Button 
                      type="button" 
                      variant="outline" 
                      size="sm"
                      onClick={() => {
                        const currentStats = block.stats || [];
                        handleUpdateBlock('stats', [...currentStats, { value: '', label: '', icon: 'users' }]);
                      }}
                    >
                      Add Stat
                    </Button>
                  </div>
                  
                  {(block.stats || []).map((stat: any, index: number) => (
                    <div key={index} className="grid grid-cols-12 gap-2 items-end border p-2 rounded">
                      <div className="col-span-3 space-y-1">
                        <Label className="text-xs">Value</Label>
                        <Input 
                          value={stat.value || ''} 
                          onChange={(e) => {
                            const newStats = [...(block.stats || [])];
                            newStats[index] = { ...stat, value: e.target.value };
                            handleUpdateBlock('stats', newStats);
                          }}
                          placeholder="e.g. 500+"
                        />
                      </div>
                      <div className="col-span-4 space-y-1">
                        <Label className="text-xs">Label</Label>
                        <Input 
                          value={stat.label || ''} 
                          onChange={(e) => {
                            const newStats = [...(block.stats || [])];
                            newStats[index] = { ...stat, label: e.target.value };
                            handleUpdateBlock('stats', newStats);
                          }}
                          placeholder="e.g. Happy Clients"
                        />
                      </div>
                      <div className="col-span-4 space-y-1">
                        <Label className="text-xs">Icon</Label>
                        <Select 
                          value={stat.icon || 'users'} 
                          onValueChange={(value) => {
                            const newStats = [...(block.stats || [])];
                            newStats[index] = { ...stat, icon: value };
                            handleUpdateBlock('stats', newStats);
                          }}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="users">Users</SelectItem>
                            <SelectItem value="star">Star</SelectItem>
                            <SelectItem value="award">Award</SelectItem>
                            <SelectItem value="calendar">Calendar</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="col-span-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="text-red-500"
                          onClick={() => {
                            const newStats = (block.stats || []).filter((_: any, i: number) => i !== index);
                            handleUpdateBlock('stats', newStats);
                          }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Generic Editor for other blocks */}
              {['heroSlider', 'about', 'serviceMatrix', 'bestSeller', 'whyChooseUs', 'aboutIntro', 'timeline', 'contactHero', 'contactLocations', 'testimonials', 'blogPreview', 'faq', 'certificates', 'process', 'team', 'pricing', 'promotions', 'featuredPackages', 'reviewsHub', 'beautyJourneys', 'serviceSearch', 'newsletter', 'packagesList'].includes(block.blockType) && (
                <div className="space-y-4">
                    <div className="p-4 bg-blue-50 text-blue-700 rounded-md text-sm">
                      This block type ({block.blockType}) is configured via the Payload CMS Admin or has a simplified editor here.
                    </div>
                    {/* Common fields if any */}
                    {block.title !== undefined && (
                      <div className="space-y-2">
                        <Label>Title</Label>
                        <Input value={block.title || ''} onChange={(e) => handleUpdateBlock('title', e.target.value)} />
                      </div>
                    )}
                    {block.heading !== undefined && (
                      <div className="space-y-2">
                        <Label>Heading</Label>
                        <Input value={block.heading || ''} onChange={(e) => handleUpdateBlock('heading', e.target.value)} />
                      </div>
                    )}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

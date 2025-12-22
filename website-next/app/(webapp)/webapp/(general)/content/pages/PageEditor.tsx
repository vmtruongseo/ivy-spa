'use client'

import React, { useState, useEffect } from 'react';
import { Page, Service, Media, Staff, Category, Package, Product, Review } from '@/payload-types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { Save, ArrowLeft, Plus, Trash2, MoveUp, MoveDown, ChevronDown, ChevronUp, GripVertical } from 'lucide-react';
import Link from 'next/link';
import { createPage, updatePage, getServices, getStaff, getCategories, getPackages, getProducts, getReviews } from './actions';
import BlockFields from './BlockFields';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BlockLibrarySheet } from './BlockLibrarySheet';
import MediaPicker from '@/app/(webapp)/webapp/(general)/content/media/_components/MediaPicker';
import { Checkbox } from "@/components/ui/checkbox";
import { Settings, Layout, Image as ImageIcon } from 'lucide-react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface PageEditorProps {
  initialData?: Partial<Page>;
  initialDataEn?: Partial<Page>;
  mode: 'create' | 'edit';
}

interface SortableBlockItemProps {
  block: any;
  index: number;
  expandedBlock: number | null;
  setExpandedBlock: (index: number | null) => void;
  handleRemoveBlock: (index: number) => void;
  handleUpdateBlock: (index: number, field: string, value: any) => void;
  services: Service[];
  staff: Staff[];
  categories: Category[];
  packages: Package[];
  products: Product[];
  reviews: Review[];
  id: string; // Ensure ID is passed
  onAddNested: (blockIndex: number, colIndex: number) => void;
}

function SortableBlockItem({
  block,
  index,
  expandedBlock,
  setExpandedBlock,
  handleRemoveBlock,
  handleUpdateBlock,
  services,
  staff,
  categories,
  packages,
  products,
  reviews,
  id,
  onAddNested,
}: SortableBlockItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} className="mb-4">
      <Card className="relative group">
        <div className="absolute right-4 top-4 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
          <Button variant="destructive" size="icon" onClick={() => handleRemoveBlock(index)}>
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>

        <CardHeader className="cursor-pointer hover:bg-gray-50 transition-colors" onClick={() => setExpandedBlock(expandedBlock === index ? null : index)}>
          <div className="flex items-center gap-4">
            <div {...attributes} {...listeners} onClick={(e) => e.stopPropagation()} className="cursor-grab hover:text-gray-700">
              <GripVertical className="w-5 h-5 text-gray-400" />
            </div>
            <CardTitle className="text-base font-medium capitalize flex items-center gap-2">
              <span className="font-mono text-gray-400 text-sm">#{index + 1}</span>
              {block.blockType.replace(/([A-Z])/g, ' $1').trim()}
              {expandedBlock === index ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </CardTitle>
          </div>
        </CardHeader>

        {expandedBlock === index && (
          <CardContent className="space-y-4 border-t pt-4">
            <BlockFields
              block={block}
              index={index}
              onUpdate={handleUpdateBlock}
              services={services}
              staff={staff}
              categories={categories}
              packages={packages}
              products={products}
              reviews={reviews}
              onAddNested={(colIndex) => onAddNested(index, colIndex)}
            />
          </CardContent>
        )}
      </Card>
    </div>
  );
}

export default function PageEditor({ initialData, initialDataEn, mode }: PageEditorProps) {
  const [activeTab, setActiveTab] = useState('content');
  const [activeLocale, setActiveLocale] = useState<'vi' | 'en'>('vi');
  const [isBlockSheetOpen, setIsBlockSheetOpen] = useState(false);
  const [nestedTarget, setNestedTarget] = useState<{ blockIndex: number, colIndex: number } | null>(null);

  // Helper to ensure blocks have IDs for DnD
  const initializeLayout = (layout: any[]) => {
    return (layout || []).map(block => ({
      ...block,
      id: block.id || Math.random().toString(36).substr(2, 9)
    }));
  };

  // State for Vietnamese data
  const [formDataVi, setFormDataVi] = useState<Partial<Page>>(initialData ? {
    ...initialData,
    layout: initializeLayout(initialData.layout || [])
  } : {
    title: '',
    slug: '',
    layout: [],
  });

  // State for English data
  const [formDataEn, setFormDataEn] = useState<Partial<Page>>(initialDataEn ? {
    ...initialDataEn,
    layout: initializeLayout(initialDataEn.layout || [])
  } : {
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
  const [staff, setStaff] = useState<Staff[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [packages, setPackages] = useState<Package[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [expandedBlock, setExpandedBlock] = useState<number | null>(null);
  const router = useRouter();

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [servicesRes, staffRes, categoriesRes, packagesRes, productsRes, reviewsRes] = await Promise.all([
          getServices(),
          getStaff(),
          getCategories(),
          getPackages(),
          getProducts(),
          getReviews()
        ]);

        if (servicesRes.success) setServices(servicesRes.data as Service[]);
        if (staffRes.success) setStaff(staffRes.data as Staff[]);
        if (categoriesRes.success) setCategories(categoriesRes.data as Category[]);
        if (packagesRes.success) setPackages(packagesRes.data as Package[]);
        if (productsRes.success) setProducts(productsRes.data as Product[]);
        if (reviewsRes.success) setReviews(reviewsRes.data as Review[]);
      } catch (error) {
        console.error("Failed to fetch dependencies", error);
      }
    };
    fetchData();
  }, []);

  const handleChange = (field: keyof Page, value: any) => {
    // If field is non-localized (settings, featuredImage), update both Vi and En states to keep them in sync on UI if needed,
    // although purely for 'vi' master state it handles it.
    // However, since formData depends on activeLocale, we must update the current one, and if it's shared, update the other.

    // Shared fields list
    const sharedFields = ['slug', 'settings', 'featuredImage', 'blockSelector'];

    if (sharedFields.includes(field)) {
      setFormDataVi(prev => ({ ...prev, [field]: value }));
      setFormDataEn(prev => ({ ...prev, [field]: value }));
    } else {
      setFormData({ ...formData, [field]: value });
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      if (mode === 'create') {
        const resVi = await createPage(formDataVi, 'vi');
        if (resVi.success && resVi.data) {
          if (formDataEn.title) {
            await updatePage(resVi.data.id, formDataEn, 'en');
          }
          toast.success('Page created successfully');
          router.push('/webapp/content/pages');
        } else {
          toast.error('Failed to create page');
        }
      } else {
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

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const layout = formData.layout || [];
      const oldIndex = layout.findIndex((item: any) => item.id === active.id);
      const newIndex = layout.findIndex((item: any) => item.id === over.id);

      const newLayout = arrayMove(layout, oldIndex, newIndex);
      handleChange('layout', newLayout);

      // Adjust expanded block
      if (expandedBlock === oldIndex) setExpandedBlock(newIndex);
      else if (expandedBlock === newIndex) setExpandedBlock(oldIndex);
    }
  };

  const handleAddBlock = (type: string) => {
    const newLayout: any[] = [...(formData.layout || [])];
    let newBlock: any = {
      blockType: type,
      id: Math.random().toString(36).substr(2, 9) // Ensure unique ID
    };

    // Initialize with safe defaults based on type
    if (type === 'hero') {
      newBlock = { ...newBlock, heading: 'New Hero', subheading: '', backgroundImage: null };
    } else if (type === 'content') {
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
    } else if (type === 'contactMap') {
      newBlock = { ...newBlock, heading: 'Contact Map' };
    } else if (type === 'contactForm') {
      newBlock = { ...newBlock, heading: 'Contact Form', subheading: 'Get in touch' };
    } else if (type === 'contactAlternative') {
      newBlock = { ...newBlock, heading: 'Other Ways to Contact', subheading: 'Reach out to us...' };
    } else if (type === 'filter') {
      newBlock = { ...newBlock, heading: 'Filter', filterType: 'category', layout: 'horizontal' };
    } else if (type === 'search') {
      newBlock = { ...newBlock, placeholder: 'Search...', scope: 'all' };
    } else if (type === 'productsList') {
      newBlock = { ...newBlock, heading: 'Our Products', limit: 12 };
    } else if (type === 'productGrid') {
      newBlock = { ...newBlock, heading: 'Product Grid', columns: '4' };
    } else if (type === 'productDetail') {
      newBlock = { ...newBlock };
    } else if (type === 'videoGallery') {
      newBlock = { ...newBlock, heading: 'Video Gallery', videos: [] };
    } else if (type === 'trackOrder') {
      newBlock = { ...newBlock, heading: 'Track Your Order' };
    } else if (type === 'section') {
      newBlock = { ...newBlock, title: 'New Section', backgroundColor: 'transparent' };
    } else if (type === 'facilities') {
      newBlock = { ...newBlock, heading: 'Our Facilities', layout: 'grid' };
    }


    if (nestedTarget) {
      // Add to nested location
      const { blockIndex, colIndex } = nestedTarget;
      const targetBlock = newLayout[blockIndex];


      if (targetBlock && ((targetBlock as any).blockType === 'section' || (targetBlock as any).blockType === 'sectionBlock')) {
        const columns = [...((targetBlock as any).columns || [])];
        if (!columns[colIndex]) columns[colIndex] = { content: [] };

        const content = [...(columns[colIndex].content || [])];
        content.push(newBlock);

        columns[colIndex] = { ...columns[colIndex], content };
        newLayout[blockIndex] = { ...targetBlock, columns } as any;

        handleChange('layout', newLayout);
      }

      // Reset nested target
      setNestedTarget(null);
    } else {
      // Add to root
      newLayout.push(newBlock);
      handleChange('layout', newLayout);
      setExpandedBlock(newLayout.length - 1);
    }
  };

  const handleRemoveBlock = (index: number) => {
    const newLayout = [...(formData.layout || [])];
    newLayout.splice(index, 1);
    handleChange('layout', newLayout);
    setExpandedBlock(null);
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
          <div className="flex items-center justify-between bg-white p-4 rounded-lg shadow-sm border">
            <h2 className="text-lg font-semibold">Content Blocks</h2>
            <div className="flex gap-2">
              <Button onClick={() => setIsBlockSheetOpen(true)} className="bg-primary text-primary-foreground hover:bg-primary/90">
                <Plus className="w-4 h-4 mr-2" />
                Add Block
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={(formData.layout || []).map((b: any) => b.id)}
                strategy={verticalListSortingStrategy}
              >
                {formData.layout?.map((block: any, index: number) => (
                  <SortableBlockItem
                    key={block.id}
                    id={block.id}
                    block={block}
                    index={index}
                    expandedBlock={expandedBlock}
                    setExpandedBlock={setExpandedBlock}
                    handleRemoveBlock={handleRemoveBlock}
                    handleUpdateBlock={handleUpdateBlock}
                    services={services}
                    staff={staff}
                    categories={categories}
                    packages={packages}
                    products={products}
                    reviews={reviews}
                    onAddNested={(blockIndex, colIndex) => {
                      setNestedTarget({ blockIndex, colIndex });
                      setIsBlockSheetOpen(true);
                    }}
                  />
                ))}
              </SortableContext>
            </DndContext>

            {(!formData.layout || formData.layout.length === 0) && (
              <div className="text-center py-12 border-2 border-dashed rounded-lg text-gray-500 bg-gray-50/50">
                <p className="mb-4">No content blocks added yet.</p>
                <div className="inline-block">
                  <Button onClick={() => setIsBlockSheetOpen(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add First Block
                  </Button>
                </div>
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
            <Button className="w-full" onClick={handleSave} disabled={isSaving}>
              <Save className="w-4 h-4 mr-2" />
              {isSaving ? 'Saving...' : 'Save Changes'}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Block Library Sheet */}
      <BlockLibrarySheet
        open={isBlockSheetOpen}
        onOpenChange={(open) => {
          setIsBlockSheetOpen(open);
          if (!open) setNestedTarget(null); // Clear target on close
        }}
        onAddBlock={handleAddBlock}
      />
    </div>
  );

  const renderSettings = () => (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in">
      <div className="lg:col-span-2 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-gray-500" />
              Featured Image
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Label>Page Feature Image (Thumbnail/Social Share)</Label>
              <MediaPicker
                value={formDataVi.featuredImage as any}
                onSelect={(media) => {
                  // Update strictly specialized for both langs if shared, or just VI if that's the source of truth
                  // Schema says not localized, so usually we update one and it syncs, or we update 'vi' state as master.
                  handleChange('featuredImage', media);
                  // Also update En for UI consistency if needed, though handleSave handles logic
                  if (activeLocale === 'vi') setFormDataEn({ ...formDataEn, featuredImage: media });
                }}
              />
              <p className="text-sm text-gray-500">
                This image will be used for social media sharing cards and page thumbnails.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Layout className="w-5 h-5 text-gray-500" />
              Display Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-2 border p-3 rounded-md">
              <Checkbox
                id="hideHeader"
                checked={(formDataVi.settings as any)?.hideHeader}
                onCheckedChange={(c) => handleChange('settings', { ...(formDataVi.settings as any), hideHeader: c })}
              />
              <Label htmlFor="hideHeader" className="flex-1 cursor-pointer">Hide Site Header</Label>
            </div>
            <div className="flex items-center space-x-2 border p-3 rounded-md">
              <Checkbox
                id="hideFooter"
                checked={(formDataVi.settings as any)?.hideFooter}
                onCheckedChange={(c) => handleChange('settings', { ...(formDataVi.settings as any), hideFooter: c })}
              />
              <Label htmlFor="hideFooter" className="flex-1 cursor-pointer">Hide Site Footer</Label>
            </div>
            <div className="flex items-center space-x-2 border p-3 rounded-md">
              <Checkbox
                id="fullWidth"
                checked={(formDataVi.settings as any)?.fullWidth}
                onCheckedChange={(c) => handleChange('settings', { ...(formDataVi.settings as any), fullWidth: c })}
              />
              <Label htmlFor="fullWidth" className="flex-1 cursor-pointer">Full Width Layout (No container)</Label>
            </div>
            <div className="flex items-center space-x-2 border p-3 rounded-md">
              <Checkbox
                id="showBreadcrumbs"
                checked={(formDataVi.settings as any)?.showBreadcrumbs !== false}
                onCheckedChange={(c) => handleChange('settings', { ...(formDataVi.settings as any), showBreadcrumbs: c })}
              />
              <Label htmlFor="showBreadcrumbs" className="flex-1 cursor-pointer">Show Breadcrumbs</Label>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>SEO & Metadata</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Slug</Label>
              <Input
                value={formDataVi.slug || ''}
                onChange={(e) => handleChange('slug', e.target.value)}
              />
            </div>
            <p className="text-xs text-gray-500">
              Page URL: /{(formDataVi.slug || '').replace(/^\//, '')}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  return (
    <div className="container mx-auto py-6 h-screen flex flex-col">
      <div className="flex items-center gap-4 mb-4 flex-shrink-0">
        <Link href="/webapp/content/pages">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold tracking-tight">
            {mode === 'create' ? 'Create New Page' : 'Edit Page'}
          </h1>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span className="font-mono bg-gray-100 px-1 rounded">{formDataVi.title || 'Untitled'}</span>
            {formDataVi.slug && <span className="text-xs">({formDataVi.slug})</span>}
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isSaving}>
            <Save className="w-4 h-4 mr-2" />
            {isSaving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
        <div className="border-b mb-6">
          <TabsList className="bg-transparent p-0">
            <TabsTrigger
              value="content"
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-10 px-4"
            >
              <Layout className="w-4 h-4 mr-2" />
              Content & Layout
            </TabsTrigger>
            <TabsTrigger
              value="settings"
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-10 px-4"
            >
              <Settings className="w-4 h-4 mr-2" />
              Page Settings
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="content" className="flex-1 mt-0 flex flex-col">
          <div className="mb-4">
            <Tabs value={activeLocale} onValueChange={(v) => setActiveLocale(v as 'vi' | 'en')} className="w-auto inline-block">
              <TabsList>
                <TabsTrigger value="vi">Vietnamese (VI)</TabsTrigger>
                <TabsTrigger value="en">English (EN)</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <div className="flex-1">
            {activeLocale === 'vi' ? renderFormContent() : renderFormContent()}
          </div>
        </TabsContent>

        <TabsContent value="settings" className="mt-0">
          {renderSettings()}
        </TabsContent>
      </Tabs>
    </div>
  );
}

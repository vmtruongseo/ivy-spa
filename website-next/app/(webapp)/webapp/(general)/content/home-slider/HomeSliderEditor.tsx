'use client'

import React, { useState, useEffect } from 'react';
import { HomePage, Media } from '@/payload-types';
import MediaPicker from '../media/_components/MediaPicker';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Trash2, Save, MoveUp, MoveDown, ChevronDown, ChevronUp, Globe, GripVertical } from 'lucide-react';
import { toast } from 'sonner';
import { updateHomeSlider } from './actions';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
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

interface HomeSliderEditorProps {
  initialData: any; // Using any to handle localized structure
}

type Slide = any; // Using any to handle localized structure
type Locale = 'en' | 'vi';

interface SortableSlideProps {
  slide: Slide;
  index: number;
  id: string;
  activeLocale: Locale;
  expandedSlide: number | null;
  toggleExpand: (index: number) => void;
  getLoc: (field: any, locale?: Locale) => string;
  handleRemoveSlide: (index: number) => void;
  handleUpdateSlide: (index: number, field: string, value: any, isLocalized?: boolean) => void;
}

function SortableSlide({
  slide,
  index,
  id,
  activeLocale,
  expandedSlide,
  toggleExpand,
  getLoc,
  handleRemoveSlide,
  handleUpdateSlide,
}: SortableSlideProps) {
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
      <Card className="overflow-hidden">
        <div
          className="bg-gray-50 p-4 flex items-center justify-between cursor-pointer hover:bg-gray-100 transition-colors"
          onClick={() => toggleExpand(index)}
        >
          <div className="flex items-center gap-4">
            <div {...attributes} {...listeners} onClick={(e) => e.stopPropagation()} className="cursor-grab hover:text-gray-700">
              <GripVertical className="w-5 h-5 text-gray-400" />
            </div>
            <span className="font-mono text-sm text-gray-500">#{index + 1}</span>
            <span className="font-medium">{getLoc(slide.title) || 'Untitled Slide'}</span>
            {slide.type === 'video' && <span className="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded">Video</span>}
          </div>
          <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
            <Button
              variant="ghost"
              size="sm"
              className="text-red-500 hover:text-red-700 hover:bg-red-50"
              onClick={() => handleRemoveSlide(index)}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => toggleExpand(index)}>
              {expandedSlide === index ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </Button>
          </div>
        </div>

        {expandedSlide === index && (
          <CardContent className="p-6 space-y-6 border-t">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Type</Label>
                  <Select
                    value={slide.type}
                    onValueChange={(value) => handleUpdateSlide(index, 'type', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="image">Image</SelectItem>
                      <SelectItem value="video">Video</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    Title <Globe className="w-3 h-3 text-gray-400" />
                  </Label>
                  <Input
                    value={getLoc(slide.title)}
                    onChange={(e) => handleUpdateSlide(index, 'title', e.target.value, true)}
                    placeholder="Slide Title"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    Highlight Text <Globe className="w-3 h-3 text-gray-400" />
                  </Label>
                  <Input
                    value={getLoc(slide.highlightText)}
                    onChange={(e) => handleUpdateSlide(index, 'highlightText', e.target.value, true)}
                    placeholder="Colored highlight text"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    Description <Globe className="w-3 h-3 text-gray-400" />
                  </Label>
                  <Textarea
                    value={getLoc(slide.description)}
                    onChange={(e) => handleUpdateSlide(index, 'description', e.target.value, true)}
                    placeholder="Slide Description"
                  />
                </div>
              </div>

              <div className="space-y-4">
                {slide.type === 'image' ? (
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      Image <Globe className="w-3 h-3 text-gray-400" />
                    </Label>
                    <MediaPicker
                      value={getLoc(slide.image) as unknown as Media | string}
                      onSelect={(media) => handleUpdateSlide(index, 'image', media, true)}
                    />
                    <div className="mt-2">
                      <Label className="text-xs text-gray-500 flex items-center gap-2">
                        External URL (Optional) <Globe className="w-3 h-3 text-gray-400" />
                      </Label>
                      <div className="flex gap-2 mt-1">
                        <Input
                          value={getLoc(slide.imageUrl) || ''}
                          onChange={(e) => handleUpdateSlide(index, 'imageUrl', e.target.value, true)}
                          placeholder="https://..."
                          className="flex-1"
                        />
                        {getLoc(slide.imageUrl) && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="text-red-500 hover:text-red-700 hover:bg-red-50 px-2"
                            onClick={() => handleUpdateSlide(index, 'imageUrl', '', true)}
                          >
                            Clear
                          </Button>
                        )}
                      </div>
                    </div>
                    {/* Preview for uploaded image */}
                    {getLoc(slide.image) && typeof getLoc(slide.image) !== 'string' && (getLoc(slide.image) as unknown as Media).url && (
                      <div className="relative w-full h-32 bg-gray-100 rounded overflow-hidden mt-2">
                        <Image
                          src={(getLoc(slide.image) as unknown as Media).url || ''}
                          alt="Preview"
                          fill
                          className="object-cover"
                        />
                      </div>
                    )}
                    {/* Preview for external URL */}
                    {!((getLoc(slide.image) as unknown as Media)?.url) && getLoc(slide.imageUrl) && (
                      <div className="relative w-full h-32 bg-gray-100 rounded overflow-hidden mt-2">
                        <Image
                          src={getLoc(slide.imageUrl)}
                          alt="Preview"
                          fill
                          className="object-cover"
                          unoptimized
                        />
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      Video URL <Globe className="w-3 h-3 text-gray-400" />
                    </Label>
                    <Input
                      value={getLoc(slide.videoUrl)}
                      onChange={(e) => handleUpdateSlide(index, 'videoUrl', e.target.value, true)}
                      placeholder="https://youtube.com/... or video URL"
                    />
                    {/* YouTube preview */}
                    {getLoc(slide.videoUrl) && (
                      <div className="relative w-full h-32 bg-gray-800 rounded overflow-hidden mt-2 flex items-center justify-center">
                        {(() => {
                          const videoUrl = getLoc(slide.videoUrl);
                          const youtubeMatch = videoUrl?.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
                          if (youtubeMatch) {
                            return (
                              <Image
                                src={`https://img.youtube.com/vi/${youtubeMatch[1]}/hqdefault.jpg`}
                                alt="Video thumbnail"
                                fill
                                className="object-cover"
                                unoptimized
                              />
                            );
                          }
                          return <span className="text-white text-sm">Video: {videoUrl?.slice(0, 40)}...</span>;
                        })()}
                      </div>
                    )}
                  </div>
                )}

                <div className="border p-4 rounded-lg space-y-4">
                  <h4 className="font-medium text-sm">Primary Action</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="flex items-center gap-2">
                        Label <Globe className="w-3 h-3 text-gray-400" />
                      </Label>
                      <Input
                        value={getLoc(slide.primaryAction?.label)}
                        onChange={(e) => handleUpdateSlide(index, 'primaryAction.label', e.target.value, true)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Type</Label>
                      <Select
                        value={slide.primaryAction?.type || 'link'}
                        onValueChange={(value) => handleUpdateSlide(index, 'primaryAction.type', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="link">Link</SelectItem>
                          <SelectItem value="booking">Booking</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="col-span-2 space-y-2">
                      <Label className="flex items-center gap-2">
                        URL <Globe className="w-3 h-3 text-gray-400" />
                      </Label>
                      <Input
                        value={getLoc(slide.primaryAction?.url)}
                        onChange={(e) => handleUpdateSlide(index, 'primaryAction.url', e.target.value, true)}
                      />
                    </div>
                  </div>
                </div>

                <div className="border p-4 rounded-lg space-y-4">
                  <h4 className="font-medium text-sm">Secondary Action</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="flex items-center gap-2">
                        Label <Globe className="w-3 h-3 text-gray-400" />
                      </Label>
                      <Input
                        value={getLoc(slide.secondaryAction?.label)}
                        onChange={(e) => handleUpdateSlide(index, 'secondaryAction.label', e.target.value, true)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Type</Label>
                      <Select
                        value={slide.secondaryAction?.type || 'link'}
                        onValueChange={(value) => handleUpdateSlide(index, 'secondaryAction.type', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="link">Link</SelectItem>
                          <SelectItem value="booking">Booking</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="col-span-2 space-y-2">
                      <Label className="flex items-center gap-2">
                        URL <Globe className="w-3 h-3 text-gray-400" />
                      </Label>
                      <Input
                        value={getLoc(slide.secondaryAction?.url)}
                        onChange={(e) => handleUpdateSlide(index, 'secondaryAction.url', e.target.value, true)}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        )}
      </Card>
    </div>
  );
}

export default function HomeSliderEditor({ initialData }: HomeSliderEditorProps) {
  // Ensure we have stable IDs for dnd-kit
  const [slides, setSlides] = useState<Slide[]>(
    (initialData.heroSlides || []).map((s: any) => ({ ...s, _id: s.id || Math.random().toString(36).substr(2, 9) }))
  );
  const [isSaving, setIsSaving] = useState(false);
  const [activeLocale, setActiveLocale] = useState<Locale>('vi');
  const router = useRouter();
  const [expandedSlide, setExpandedSlide] = useState<number | null>(0);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const getLoc = (field: any, locale: Locale = activeLocale) => {
    if (!field) return '';
    if (typeof field === 'string') return field;
    return field[locale] || field['vi'] || field['en'] || Object.values(field)[0] || '';
  };

  const setLoc = (obj: any, field: string, value: string, locale: Locale = activeLocale) => {
    const current = obj[field] || {};
    if (typeof current === 'string') {
      return { ...obj, [field]: { [locale]: value } };
    }
    return { ...obj, [field]: { ...current, [locale]: value } };
  };

  const handleAddSlide = () => {
    setSlides([
      ...slides,
      {
        _id: Math.random().toString(36).substr(2, 9),
        type: 'image',
        title: { en: 'New Slide', vi: 'Slide Mới' },
        primaryAction: { type: 'link', label: { en: 'Button', vi: 'Nút' } },
        secondaryAction: { type: 'link', label: { en: 'Link', vi: 'Liên kết' } },
      } as Slide,
    ]);
    setExpandedSlide(slides.length);
  };

  const handleRemoveSlide = (index: number) => {
    const newSlides = [...slides];
    newSlides.splice(index, 1);
    setSlides(newSlides);
    if (expandedSlide === index) {
      setExpandedSlide(null);
    } else if (expandedSlide !== null && expandedSlide > index) {
      setExpandedSlide(expandedSlide - 1);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setSlides((items) => {
        const oldIndex = items.findIndex((item) => item._id === active.id);
        const newIndex = items.findIndex((item) => item._id === over.id);

        // Adjust expanded slide index
        if (expandedSlide === oldIndex) setExpandedSlide(newIndex);
        else if (expandedSlide === newIndex) setExpandedSlide(oldIndex);

        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const handleUpdateSlide = (index: number, field: string, value: any, isLocalized = false) => {
    const newSlides = [...slides];
    let slide = { ...newSlides[index] };

    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      if (isLocalized) {
        const parentObj = slide[parent] || {};
        const childObj = parentObj[child] || {};
        const newChildValue = typeof childObj === 'string'
          ? { [activeLocale]: value }
          : { ...childObj, [activeLocale]: value };
        slide[parent] = { ...parentObj, [child]: newChildValue };
      } else {
        slide[parent] = { ...slide[parent], [child]: value };
      }
    } else {
      if (isLocalized) {
        slide = setLoc(slide, field, value);
      } else {
        slide[field] = value;
      }
    }

    newSlides[index] = slide;
    setSlides(newSlides);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const slidesToSave = slides.map(slide => {
        const extractId = (val: any): string | null => {
          if (!val) return null;
          if (typeof val === 'string') return val;
          if (typeof val === 'number') return String(val);
          if (typeof val === 'object') {
            // Handle Media object with id field
            if (val.id) return typeof val.id === 'string' ? val.id : String(val.id);
            // Handle case where object has no id (invalid)
            return null;
          }
          return null;
        };

        const processImage = (imgField: any) => {
          if (!imgField) return null;
          // Handle localized object with en/vi keys
          if (imgField.en !== undefined || imgField.vi !== undefined) {
            const enId = extractId(imgField.en);
            const viId = extractId(imgField.vi);
            // Return null if both are null (no image set)
            if (!enId && !viId) return null;
            // Always return both locales for Payload's locale:'all' update
            return { en: enId, vi: viId };
          }
          // Handle direct value (non-localized or single value)
          return extractId(imgField);
        };
        // Remove internal _id before saving if needed, though payload ignores extra fields usually
        const { _id, ...rest } = slide;
        return {
          ...rest,
          image: processImage(slide.image)
        };
      });

      const result = await updateHomeSlider({ heroSlides: slidesToSave });
      if (result.success) {
        toast.success('Home slider updated successfully');
        router.refresh();
      } else {
        toast.error(result.error || 'Failed to update home slider');
      }
    } catch (error) {
      toast.error('An error occurred');
    } finally {
      setIsSaving(false);
    }
  };

  const toggleExpand = (index: number) => {
    setExpandedSlide(expandedSlide === index ? null : index);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <Tabs value={activeLocale} onValueChange={(v) => setActiveLocale(v as Locale)} className="w-[200px]">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="en">English</TabsTrigger>
            <TabsTrigger value="vi">Tiếng Việt</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex gap-2">
          <Button onClick={handleAddSlide} variant="outline">
            <Plus className="w-4 h-4 mr-2" />
            Add Slide
          </Button>
          <Button onClick={handleSave} disabled={isSaving}>
            <Save className="w-4 h-4 mr-2" />
            {isSaving ? 'Saving...' : 'Save Changes'}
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
            items={slides.map(s => s._id)}
            strategy={verticalListSortingStrategy}
          >
            {slides.map((slide, index) => (
              <SortableSlide
                key={slide._id}
                id={slide._id}
                slide={slide}
                index={index}
                activeLocale={activeLocale}
                expandedSlide={expandedSlide}
                toggleExpand={toggleExpand}
                getLoc={getLoc}
                handleRemoveSlide={handleRemoveSlide}
                handleUpdateSlide={handleUpdateSlide}
              />
            ))}
          </SortableContext>
        </DndContext>

        {slides.length === 0 && (
          <div className="text-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-200">
            <p className="text-gray-500 mb-4">No slides added yet.</p>
            <Button onClick={handleAddSlide} variant="outline">
              <Plus className="w-4 h-4 mr-2" />
              Add First Slide
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

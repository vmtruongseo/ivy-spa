'use client'

import React, { useState } from 'react';
import { Gallery, Media } from '@/payload-types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import MediaPicker from '../../media/_components/MediaPicker';
import { createGallery, updateGallery } from '../actions';
import Image from 'next/image';
import { Save, ChevronLeft, Upload } from 'lucide-react';
import LexicalEditor from '@/components/editor/LexicalEditor';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';

interface GalleryEditorProps {
  initialData?: Gallery;
  mode: 'create' | 'edit';
}

export default function GalleryEditor({ initialData, mode }: GalleryEditorProps) {
  const [data, setData] = useState<Partial<Gallery>>(initialData || {
    title: '',
  });
  const [isSaving, setIsSaving] = useState(false);
  const router = useRouter();

  const handleSave = async () => {
    if (!data.title) {
      toast.error('Title is required');
      return;
    }

    setIsSaving(true);
    try {
      const dataToSave = {
        ...data,
        beforeImage: typeof data.beforeImage === 'object' && data.beforeImage !== null ? (data.beforeImage as Media).id : data.beforeImage,
        afterImage: typeof data.afterImage === 'object' && data.afterImage !== null ? (data.afterImage as Media).id : data.afterImage,
        service: typeof data.service === 'object' && data.service !== null ? (data.service as any).id : data.service,
        customer: typeof data.customer === 'object' && data.customer !== null ? (data.customer as any).id : data.customer,
      };

      let result;
      if (mode === 'create') {
        result = await createGallery(dataToSave);
      } else {
        result = await updateGallery(initialData!.id, dataToSave);
      }

      if (result.success) {
        toast.success(`Gallery ${mode === 'create' ? 'created' : 'updated'} successfully`);
        router.push('/webapp/content/galleries');
        router.refresh();
      } else {
        toast.error(result.error || 'Failed to save gallery');
      }
    } catch (error) {
      toast.error('An error occurred');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="w-full space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/webapp/content/galleries">
              <ChevronLeft className="w-4 h-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              {mode === 'create' ? 'Create Gallery Entry' : 'Edit Gallery Entry'}
            </h1>
            <p className="text-sm text-muted-foreground">
              Manage before/after images and treatment details.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isSaving}>
            <Save className="w-4 h-4 mr-2" />
            {isSaving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Form & Details (8 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input
                  value={data.title || ''}
                  onChange={(e) => setData({ ...data, title: e.target.value })}
                  placeholder="e.g. Acne Treatment Result for Patient A"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Service ID</Label>
                  <Input
                    value={typeof data.service === 'string' ? data.service : (data.service as any)?.id || ''}
                    onChange={(e) => setData({ ...data, service: e.target.value })}
                    placeholder="Related Service ID"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Customer ID</Label>
                  <Input
                    value={typeof data.customer === 'string' ? data.customer : (data.customer as any)?.id || ''}
                    onChange={(e) => setData({ ...data, customer: e.target.value })}
                    placeholder="Customer ID"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Patient Age</Label>
                  <Input
                    type="number"
                    value={data.patientAge || ''}
                    onChange={(e) => setData({ ...data, patientAge: parseFloat(e.target.value) })}
                    placeholder="Age"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Treatment Duration</Label>
                  <Input
                    value={data.treatmentDuration || ''}
                    onChange={(e) => setData({ ...data, treatmentDuration: e.target.value })}
                    placeholder="e.g. 2 weeks"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Case Description</CardTitle>
            </CardHeader>
            <CardContent>
              <LexicalEditor
                initialValue={data.description || ''}
                onChange={(editorState) => {
                  const json = JSON.stringify(editorState.toJSON());
                  setData({ ...data, description: json });
                }}
              />
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Images (4 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="lg:sticky lg:top-6">
            <CardHeader>
              <CardTitle>Before & After Images</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="font-semibold text-base">Before Treatment</Label>
                  <MediaPicker
                    value={data.beforeImage as Media | string}
                    onSelect={(media) => setData({ ...data, beforeImage: media })}
                  />
                </div>

                <div className="relative w-full aspect-[4/3] bg-gray-100 rounded-lg overflow-hidden border-2 border-dashed border-gray-200 flex items-center justify-center">
                  {data.beforeImage && (typeof data.beforeImage !== 'string' ? (data.beforeImage as Media).url : null) ? (
                    <Image
                      src={(data.beforeImage as Media).url || ''}
                      alt="Before Preview"
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="text-gray-400 flex flex-col items-center">
                      <Upload className="w-8 h-8 mb-2 opacity-50" />
                      <span className="text-sm">No image selected</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="font-semibold text-base">After Treatment</Label>
                  <MediaPicker
                    value={data.afterImage as Media | string}
                    onSelect={(media) => setData({ ...data, afterImage: media })}
                  />
                </div>

                <div className="relative w-full aspect-[4/3] bg-gray-100 rounded-lg overflow-hidden border-2 border-dashed border-gray-200 flex items-center justify-center">
                  {data.afterImage && (typeof data.afterImage !== 'string' ? (data.afterImage as Media).url : null) ? (
                    <Image
                      src={(data.afterImage as Media).url || ''}
                      alt="After Preview"
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="text-gray-400 flex flex-col items-center">
                      <Upload className="w-8 h-8 mb-2 opacity-50" />
                      <span className="text-sm">No image selected</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t text-sm text-gray-500">
                <p>Tip: For best results, use images with the same aspect ratio (e.g. 4:3 or 1:1) to ensure side-by-side comparison looks great.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

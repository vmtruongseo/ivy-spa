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
import { Save } from 'lucide-react';
import LexicalEditor from '@/components/editor/LexicalEditor';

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
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
            <div className="space-y-2">
            <Label>Title</Label>
            <Input
                value={data.title || ''}
                onChange={(e) => setData({ ...data, title: e.target.value })}
                placeholder="Gallery Title"
            />
            </div>

            <div className="space-y-2">
            <Label>Service ID</Label>
            <Input
                value={typeof data.service === 'string' ? data.service : (data.service as any)?.id || ''}
                onChange={(e) => setData({ ...data, service: e.target.value })}
                placeholder="Service ID"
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
        </div>

        <div className="space-y-4">
            <div className="space-y-2">
                <Label>Before Image</Label>
                <MediaPicker
                    value={data.beforeImage as Media | string}
                    onSelect={(media) => setData({ ...data, beforeImage: media })}
                />
                {data.beforeImage && (typeof data.beforeImage !== 'string' ? (data.beforeImage as Media).url : null) && (
                    <div className="relative w-full aspect-[4/5] border rounded bg-gray-50 mt-2">
                    <Image
                        src={(data.beforeImage as Media).url || ''}
                        alt="Before Preview"
                        fill
                        className="object-contain p-2"
                    />
                    </div>
                )}
            </div>

            <div className="space-y-2">
                <Label>After Image</Label>
                <MediaPicker
                    value={data.afterImage as Media | string}
                    onSelect={(media) => setData({ ...data, afterImage: media })}
                />
                {data.afterImage && (typeof data.afterImage !== 'string' ? (data.afterImage as Media).url : null) && (
                    <div className="relative w-full aspect-[4/5] border rounded bg-gray-50 mt-2">
                    <Image
                        src={(data.afterImage as Media).url || ''}
                        alt="After Preview"
                        fill
                        className="object-contain p-2"
                    />
                    </div>
                )}
            </div>
        </div>
      </div>

      <div className="space-y-2">
        <Label>Description</Label>
        <LexicalEditor
            initialValue={data.description || ''}
            onChange={(editorState) => {
                const json = JSON.stringify(editorState.toJSON());
                setData({ ...data, description: json });
            }}
        />
      </div>

      <div className="flex justify-end gap-4 pt-4">
        <Button variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button onClick={handleSave} disabled={isSaving}>
          <Save className="w-4 h-4 mr-2" />
          {isSaving ? 'Saving...' : 'Save Gallery'}
        </Button>
      </div>
    </div>
  );
}

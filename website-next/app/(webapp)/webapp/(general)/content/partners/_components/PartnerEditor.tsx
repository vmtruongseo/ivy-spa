'use client'

import React, { useState } from 'react';
import { Partner, Media } from '@/payload-types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import MediaPicker from '../../media/_components/MediaPicker';
import { createPartner, updatePartner } from '../actions';
import Image from 'next/image';
import { Save } from 'lucide-react';
import LexicalEditor from '@/components/editor/LexicalEditor';

interface PartnerEditorProps {
  initialData?: Partner;
  mode: 'create' | 'edit';
}

export default function PartnerEditor({ initialData, mode }: PartnerEditorProps) {
  const [data, setData] = useState<Partial<Partner>>(initialData || {
    name: '',
    order: 0,
  });
  const [isSaving, setIsSaving] = useState(false);
  const router = useRouter();

  const handleSave = async () => {
    if (!data.name) {
      toast.error('Name is required');
      return;
    }

    setIsSaving(true);
    try {
      const dataToSave = {
        ...data,
        logo: typeof data.logo === 'object' && data.logo !== null ? (data.logo as Media).id : data.logo
      };

      let result;
      if (mode === 'create') {
        result = await createPartner(dataToSave as any);
      } else {
        result = await updatePartner(initialData!.id, dataToSave);
      }

      if (result.success) {
        toast.success(`Partner ${mode === 'create' ? 'created' : 'updated'} successfully`);
        router.push('/webapp/content/partners');
        router.refresh();
      } else {
        toast.error(result.error || 'Failed to save partner');
      }
    } catch (error) {
      toast.error('An error occurred');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label>Name</Label>
          <Input
            value={data.name || ''}
            onChange={(e) => setData({ ...data, name: e.target.value })}
            placeholder="Partner Name"
          />
        </div>

        <div className="space-y-2">
          <Label>Logo</Label>
          <MediaPicker
            value={data.logo as Media | string}
            onSelect={(media) => setData({ ...data, logo: media })}
          />
          {data.logo && (typeof data.logo !== 'string' ? (data.logo as Media).url : null) && (
            <div className="relative w-32 h-32 border rounded bg-gray-50 mt-2">
              <Image
                src={(data.logo as Media).url || ''}
                alt="Preview"
                fill
                className="object-contain p-2"
              />
            </div>
          )}
        </div>

        <div className="space-y-2">
          <Label>Website URL</Label>
          <Input
            value={data.website || ''}
            onChange={(e) => setData({ ...data, website: e.target.value })}
            placeholder="https://..."
          />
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

        <div className="space-y-2">
          <Label>Order</Label>
          <Input
            type="number"
            value={data.order || 0}
            onChange={(e) => setData({ ...data, order: parseInt(e.target.value) })}
          />
        </div>

        <div className="flex justify-end gap-4 pt-4">
          <Button variant="outline" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isSaving}>
            <Save className="w-4 h-4 mr-2" />
            {isSaving ? 'Saving...' : 'Save Partner'}
          </Button>
        </div>
      </div>
    </div>
  );
}

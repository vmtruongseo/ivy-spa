'use client'

import React, { useState } from 'react';
import { Promotion, Media } from '@/payload-types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { Save, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import MediaPicker from '@/app/(webapp)/webapp/(general)/content/media/_components/MediaPicker';
import Image from 'next/image';
import AddToHomeSlider from '@/components/admin/AddToHomeSlider';
import { createPromotion, updatePromotion } from '../actions';

interface PromotionEditorProps {
  initialData?: Partial<Promotion>;
  mode: 'create' | 'edit';
}

export default function PromotionEditor({ initialData, mode }: PromotionEditorProps) {
  const [formData, setFormData] = useState<Partial<Promotion>>(initialData || {
    title: '',
    discountType: 'percentage',
    discountValue: 0,
    active: true,
  });
  const [isSaving, setIsSaving] = useState(false);
  const router = useRouter();

  const handleChange = (field: keyof Promotion, value: any) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleSave = async () => {
    if (!formData.title) {
      toast.error('Title is required');
      return;
    }

    setIsSaving(true);
    try {
      const dataToSave = {
        ...formData,
        image: typeof formData.image === 'object' && formData.image !== null ? (formData.image as Media).id : formData.image
      };

      let result;
      if (mode === 'create') {
        result = await createPromotion(dataToSave as any);
      } else {
        if (!formData.id) {
            toast.error('ID is missing');
            return;
        }
        result = await updatePromotion(formData.id, dataToSave);
      }

      if (result.success) {
        toast.success(`Promotion ${mode === 'create' ? 'created' : 'updated'} successfully`);
        router.push('/webapp/marketing/promotions');
        router.refresh();
      } else {
        toast.error(result.error || `Failed to ${mode} promotion`);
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
            <Link href="/webapp/marketing/promotions">
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </Button>
          <h1 className="text-2xl font-bold tracking-tight">
            {mode === 'create' ? 'New Promotion' : `Edit Promotion: ${formData.title}`}
          </h1>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleSave} disabled={isSaving}>
            <Save className="w-4 h-4 mr-2" />
            {isSaving ? 'Saving...' : 'Save Promotion'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="space-y-4 bg-white p-6 rounded-lg border shadow-sm">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input
                value={formData.title || ''}
                onChange={(e) => handleChange('title', e.target.value)}
                placeholder="Promotion Title"
              />
            </div>

            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                value={formData.description || ''}
                onChange={(e) => handleChange('description', e.target.value)}
                placeholder="Description"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Discount Type</Label>
                <Select
                  value={formData.discountType || 'percentage'}
                  onValueChange={(value) => handleChange('discountType', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="percentage">Percentage (%)</SelectItem>
                    <SelectItem value="fixed">Fixed Amount</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Value</Label>
                <Input
                  type="number"
                  value={formData.discountValue || 0}
                  onChange={(e) => handleChange('discountValue', parseFloat(e.target.value))}
                />
              </div>
            </div>
          </div>

          {/* Add to Home Slider Section */}
          <AddToHomeSlider
            title={formData.title || ''}
            description={formData.description || ''}
            image={formData.image as Media}
            link={`/promotions/${formData.id}`} // Assuming public route
            label="View Offer"
            disabled={mode === 'create'} // Only allow adding after creation to ensure we have an ID/Link
          />
          {mode === 'create' && (
            <p className="text-xs text-muted-foreground mt-1 ml-1">
              Save the promotion first to add it to the Home Slider.
            </p>
          )}
        </div>

        <div className="space-y-6">
          <div className="space-y-4 bg-white p-6 rounded-lg border shadow-sm">
            <div className="space-y-2">
              <Label>Status</Label>
              <div className="flex items-center space-x-2">
                <Switch
                  checked={formData.active || false}
                  onCheckedChange={(checked) => handleChange('active', checked)}
                />
                <span>{formData.active ? 'Active' : 'Inactive'}</span>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Image</Label>
              <MediaPicker
                value={formData.image as Media | string}
                onSelect={(media) => handleChange('image', media)}
              />
              {formData.image && (typeof formData.image !== 'string' ? (formData.image as Media).url : null) && (
                <div className="relative w-full h-48 border rounded bg-gray-50 mt-2 overflow-hidden">
                  <Image
                    src={(formData.image as Media).url || ''}
                    alt="Preview"
                    fill
                    className="object-cover"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

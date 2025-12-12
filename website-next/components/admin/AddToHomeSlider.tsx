'use client'

import React, { useState } from 'react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { addToHomeSlider } from '@/app/(webapp)/webapp/(general)/content/home-slider/actions';
import { toast } from 'sonner';
import { Media } from '@/payload-types';

interface AddToHomeSliderProps {
  title: string;
  description?: string;
  image?: string | Media | null;
  link?: string;
  label?: string;
  disabled?: boolean;
}

export default function AddToHomeSlider({ 
  title, 
  description, 
  image, 
  link, 
  label,
  disabled 
}: AddToHomeSliderProps) {
  const [added, setAdded] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleToggle = async (checked: boolean) => {
    if (!checked) {
      // We don't support removing yet via this simple toggle
      setAdded(false);
      return;
    }

    if (!image) {
      toast.error('An image is required to add to the Home Slider.');
      return;
    }

    const imageId = typeof image === 'string' ? image : image.id;

    setLoading(true);
    try {
      const result = await addToHomeSlider({
        title,
        description,
        image: imageId,
        link,
        label
      });

      if (result.success) {
        toast.success('Added to Home Slider successfully!');
        setAdded(true);
      } else {
        toast.error(result.error || 'Failed to add to Home Slider');
        setAdded(false); // Revert
      }
    } catch (error) {
      toast.error('An error occurred');
      setAdded(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center space-x-2 border p-4 rounded-lg bg-gray-50">
      <Switch
        id="add-to-slider"
        checked={added}
        onCheckedChange={handleToggle}
        disabled={disabled || loading || added} // Disable if already added to prevent duplicates for now
      />
      <div className="grid gap-1.5 leading-none">
        <Label htmlFor="add-to-slider" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
          Show on Home Slider
        </Label>
        <p className="text-xs text-muted-foreground">
          {added 
            ? 'This item has been added to the Home Slider.' 
            : 'Automatically create a slide on the homepage for this item.'}
        </p>
      </div>
    </div>
  );
}

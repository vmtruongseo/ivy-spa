'use server'

import { getPayloadClient } from '@/lib/payload';
import { HomePage } from '@/payload-types';
import { revalidatePath } from 'next/cache';

interface SlideData {
  title: string;
  description?: string;
  image: string; // Media ID
  link?: string;
  label?: string;
}

export async function addToHomeSlider(data: SlideData) {
  const payload = await getPayloadClient();
  
  try {
    // 1. Fetch current Home Page data
    const homePage = await payload.findGlobal({
      slug: 'home-page',
    });

    // 2. Prepare new slide
    const newSlide: NonNullable<HomePage['heroSlides']>[number] = {
      type: 'image',
      title: data.title,
      description: data.description,
      image: data.image,
      primaryAction: {
        type: 'link',
        label: data.label || 'View Details',
        url: data.link || '#',
      },
    };

    // 3. Append to existing slides
    const currentSlides = homePage.heroSlides || [];
    const updatedSlides = [...currentSlides, newSlide];

    // 4. Update Home Page
    await payload.updateGlobal({
      slug: 'home-page',
      data: {
        heroSlides: updatedSlides,
      },
    });

    revalidatePath('/'); // Revalidate home page
    return { success: true };
  } catch (error) {
    console.error('Failed to add to home slider:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

export async function updateHomeSlider(data: any) {
  const payload = await getPayloadClient();

  try {
    await payload.updateGlobal({
      slug: 'home-page',
      data: {
        heroSlides: data.heroSlides,
      },
      locale: 'all', // Enable localized updates
    });
    revalidatePath('/webapp/content/home-slider');
    revalidatePath('/');
    return { success: true };
  } catch (error) {
    console.error('Error updating home slider:', error);
    return { success: false, error: 'Failed to update home slider' };
  }
}

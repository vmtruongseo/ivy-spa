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
    // Extract locale-specific data for slides
    const slidesForEn = data.heroSlides.map((slide: any) => {
      const result: any = { ...slide };
      // Handle localized text fields - extract 'en' value
      for (const key of ['title', 'description', 'highlightText', 'imageUrl', 'videoUrl']) {
        if (result[key] && typeof result[key] === 'object' && (result[key].en !== undefined || result[key].vi !== undefined)) {
          result[key] = result[key].en ?? null;
        }
      }
      // Handle localized image upload - extract 'en' value
      if (result.image && typeof result.image === 'object' && (result.image.en !== undefined || result.image.vi !== undefined)) {
        result.image = result.image.en ?? null;
      }
      // Handle nested actions
      if (result.primaryAction) {
        for (const key of ['label', 'url']) {
          if (result.primaryAction[key] && typeof result.primaryAction[key] === 'object') {
            result.primaryAction[key] = result.primaryAction[key].en ?? null;
          }
        }
      }
      if (result.secondaryAction) {
        for (const key of ['label', 'url']) {
          if (result.secondaryAction[key] && typeof result.secondaryAction[key] === 'object') {
            result.secondaryAction[key] = result.secondaryAction[key].en ?? null;
          }
        }
      }
      return result;
    });

    const slidesForVi = data.heroSlides.map((slide: any) => {
      const result: any = { ...slide };
      // Handle localized text fields - extract 'vi' value
      for (const key of ['title', 'description', 'highlightText', 'imageUrl', 'videoUrl']) {
        if (result[key] && typeof result[key] === 'object' && (result[key].en !== undefined || result[key].vi !== undefined)) {
          result[key] = result[key].vi ?? null;
        }
      }
      // Handle localized image upload - extract 'vi' value
      if (result.image && typeof result.image === 'object' && (result.image.en !== undefined || result.image.vi !== undefined)) {
        result.image = result.image.vi ?? null;
      }
      // Handle nested actions
      if (result.primaryAction) {
        for (const key of ['label', 'url']) {
          if (result.primaryAction[key] && typeof result.primaryAction[key] === 'object') {
            result.primaryAction[key] = result.primaryAction[key].vi ?? null;
          }
        }
      }
      if (result.secondaryAction) {
        for (const key of ['label', 'url']) {
          if (result.secondaryAction[key] && typeof result.secondaryAction[key] === 'object') {
            result.secondaryAction[key] = result.secondaryAction[key].vi ?? null;
          }
        }
      }
      return result;
    });

    // Update EN locale
    await payload.updateGlobal({
      slug: 'home-page',
      data: { heroSlides: slidesForEn },
      locale: 'en',
    });

    // Update VI locale
    await payload.updateGlobal({
      slug: 'home-page',
      data: { heroSlides: slidesForVi },
      locale: 'vi',
    });

    revalidatePath('/webapp/content/home-slider');
    revalidatePath('/');
    return { success: true };
  } catch (error) {
    console.error('Error updating home slider:', error);
    return { success: false, error: 'Failed to update home slider' };
  }
}

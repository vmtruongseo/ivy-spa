import React from 'react';
import { Metadata } from 'next';
import MediaGallery from '@/components/home/MediaGallery';
import { PreFooterCTA } from '@/components/layout/PreFooterCTA';
import { Container } from '@/components/ui/container';
import { getPayloadClient } from '@/lib/payload';
import type { BeforeAfterItem, VideoItem } from '@/types/gallery';
import { RenderBlocks } from '@/modules/content/components/RenderBlocks';

export const metadata: Metadata = {
  title: 'Thư Viện Hình Ảnh | IVY Beauty & Spa',
  description: 'Thư viện hình ảnh trước/sau, video quy trình và không gian spa tại IVY Beauty & Spa - Xem kết quả thực tế từ hàng ngàn khách hàng.',
};

async function getGalleryData() {
  const payload = await getPayloadClient();

  try {
    const [galleriesResult, videosResult] = await Promise.all([
      payload.find({
        collection: 'galleries',
        depth: 2,
        limit: 100,
      }),
      payload.find({
        collection: 'videos',
        depth: 1,
        limit: 100,
      }),
    ]);

    const beforeAfterItems: BeforeAfterItem[] = galleriesResult.docs.map((doc: any) => ({
      id: doc.id,
      category: doc.service?.category?.slug || 'all', // Assuming service has category relationship
      before: typeof doc.beforeImage === 'object' ? doc.beforeImage?.url : doc.beforeImageUrl || '',
      after: typeof doc.afterImage === 'object' ? doc.afterImage?.url : doc.afterImageUrl || '',
      title: typeof doc.title === 'object' ? doc.title.vi : doc.title,
      description: doc.notes || 'Kết quả điều trị thực tế',
    }));

    const videos: VideoItem[] = videosResult.docs.map((doc: any) => ({
      id: doc.id,
      thumbnail: typeof doc.thumbnail === 'object' ? doc.thumbnail?.url : '',
      title: typeof doc.title === 'object' ? doc.title.vi : doc.title,
      duration: doc.duration || '0:00',
      views: '1.2K', // Mock data
      likes: '150', // Mock data
      url: doc.url,
      category: doc.category,
    }));

    return { beforeAfterItems, videos };
  } catch (error) {
    console.error('Error fetching gallery data:', error);
    return { beforeAfterItems: [], videos: [] };
  }
}

export default async function GalleryPage() {
  const payload = await getPayloadClient();

  // 1. Try to fetch Gallery Page from 'Pages' collection
  let cmsPage: any = null;
  try {
    const result = await payload.find({
      collection: 'pages',
      where: {
        slug: {
          equals: 'gallery',
        },
      },
      depth: 2,
    });
    if (result.docs.length > 0) {
      cmsPage = result.docs[0];
    }
  } catch (error) {
    console.error("Error fetching gallery page from Pages collection:", error);
  }

  // If we have a layout from CMS, use it
  if (cmsPage && cmsPage.layout && cmsPage.layout.length > 0) {
    return (
      <main className="min-h-screen">
        <RenderBlocks layout={cmsPage.layout} />
      </main>
    );
  }

  // Fallback to hardcoded logic
  const { beforeAfterItems, videos } = await getGalleryData();

  return (
    <main className="min-h-screen bg-white dark:bg-ivy-deep-black">
      {/* Hero Section */}
      <section className="relative py-20 bg-ivy-light-gray dark:bg-ivy-dark-gray overflow-hidden">
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="font-playfair text-4xl md:text-5xl font-bold text-ivy-ink dark:text-white mb-6">
              Thư Viện Hình Ảnh
            </h1>
            <p className="font-futura text-lg text-gray-600 dark:text-gray-300">
              Khám phá không gian sang trọng và kết quả điều trị thực tế tại IVY Beauty & Spa
            </p>
          </div>
        </div>
      </section>

      {/* Gallery Component */}
      <MediaGallery 
        beforeAfterItems={beforeAfterItems}
        videos={videos}
      />

      {/* CTA */}
      <PreFooterCTA />
    </main>
  );
}

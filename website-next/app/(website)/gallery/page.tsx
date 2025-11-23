import React from 'react';
import { Metadata } from 'next';
import MediaGallery from '@/components/home/MediaGallery';
import { PreFooterCTA } from '@/components/layout/PreFooterCTA';
import { Container } from '@/components/ui/container';
import { getPayloadClient } from '@/lib/payload';
import type { BeforeAfterItem, VideoItem } from '@/types/gallery';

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
  const { beforeAfterItems, videos } = await getGalleryData();

  return (
    <main className="min-h-screen bg-white pt-20">
      {/* Hero Section */}
      <section className="relative bg-ivy-primary/5 py-20 mb-12">
        <Container>
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h1 className="text-4xl md:text-5xl font-bold font-playfair text-gray-900">
              Thư Viện Hình Ảnh
            </h1>
            <p className="text-lg text-gray-600 font-futura leading-relaxed">
              Khám phá những hình ảnh thực tế về kết quả điều trị, quy trình dịch vụ và không gian sang trọng tại IVY Beauty & Spa.
            </p>
          </div>
        </Container>
        
        {/* Decorative Elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none opacity-30">
          <div className="absolute top-10 left-10 w-64 h-64 bg-ivy-primary/10 rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-ivy-gold/10 rounded-full blur-3xl" />
        </div>
      </section>

      {/* Main Gallery Content */}
      <div className="pb-20">
        <MediaGallery 
          beforeAfterItems={beforeAfterItems.length > 0 ? beforeAfterItems : undefined}
          videos={videos.length > 0 ? videos : undefined}
        />
      </div>

      <PreFooterCTA />
    </main>
  );
}

import React from 'react';
import { Metadata } from 'next';
import { VideoGrid } from '@/components/videos/VideoGrid';
import { Container } from '@/components/ui/container';
import { getPayloadClient } from '@/lib/payload';
import { RenderBlocks } from '@/modules/content/components/RenderBlocks';

export const metadata: Metadata = {
  title: 'Videos | IVY Beauty & Spa',
  description: 'Xem video hướng dẫn làm đẹp, phun xăm thẩm mỹ và chăm sóc da chuyên nghiệp từ IVY Beauty Spa.',
};

export default async function VideosPage() {
  const payload = await getPayloadClient();

  // 1. Try to fetch Videos Page from 'Pages' collection
  let cmsPage: any = null;
  try {
    const result = await payload.find({
      collection: 'pages',
      where: {
        slug: {
          equals: 'videos',
        },
      },
      depth: 2,
    });
    if (result.docs.length > 0) {
      cmsPage = result.docs[0];
    }
  } catch (error) {
    console.error("Error fetching videos page from Pages collection:", error);
  }

  // If we have a layout from CMS, use it
  if (cmsPage && cmsPage.layout && cmsPage.layout.length > 0) {
    return (
      <main className="min-h-screen">
        <RenderBlocks layout={cmsPage.layout} />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-spa-body py-12 md:py-20">
      <Container>
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h1 className="font-playfair text-4xl md:text-5xl font-bold text-spa-ink mb-4">
            Thư Viện Video
          </h1>
          <p className="font-futura text-lg text-gray-600">
            Khám phá quy trình làm đẹp chuẩn y khoa và bí quyết chăm sóc da từ chuyên gia IVY
          </p>
        </div>

        <VideoGrid />
      </Container>
    </main>
  );
}

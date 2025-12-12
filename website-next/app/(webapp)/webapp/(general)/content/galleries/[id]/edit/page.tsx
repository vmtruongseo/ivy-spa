import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/admin/PageHeader';
import GalleryEditor from '../../_components/GalleryEditor';

export default async function EditGalleryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const payload = await getPayloadClient();
  
  let gallery;
  try {
    gallery = await payload.findByID({
      collection: 'galleries',
      id,
      depth: 1,
    });
  } catch (e) {
    notFound();
  }

  if (!gallery) notFound();

  return (
    <div className="space-y-6 p-6">
      <PageHeader
        title={`Edit Gallery: ${gallery.title}`}
        description="Update gallery details"
        backHref={`/webapp/content/galleries/${id}`}
      />
      <GalleryEditor initialData={gallery} mode="edit" />
    </div>
  );
}

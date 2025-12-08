import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { Metadata } from 'next';
import MediaList from './_components/MediaList';
import PageHeader from '@/components/admin/PageHeader';

export const metadata: Metadata = {
  title: 'Media Library | Content | IVY Beauty & Spa',
  description: 'Manage images and files',
};

export default async function MediaPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const page = Number(resolvedSearchParams?.page) || 1;
  const limit = 20; // Higher limit for media grid
  const payload = await getPayloadClient();

  const media = await payload.find({
    collection: 'media',
    limit,
    page,
    depth: 1,
    sort: '-createdAt',
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Media Library"
        description="Manage images and files"
        action={{
          label: "Upload Media",
          href: "/webapp/content/media/new"
        }}
      />

      <MediaList 
        data={media.docs}
        totalPages={media.totalPages}
        currentPage={media.page || 1}
      />
    </div>
  );
}

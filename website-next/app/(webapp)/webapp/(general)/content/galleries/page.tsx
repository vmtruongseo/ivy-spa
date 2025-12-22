import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import PageHeader from '@/components/admin/PageHeader';
import GalleryList from './_components/GalleryList';

export const dynamic = 'force-dynamic';

export default async function GalleriesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const page = Number(resolvedSearchParams?.page) || 1;
  const limit = 10;

  const payload = await getPayloadClient();
  const galleries = await payload.find({
    collection: 'galleries',
    page,
    limit,
    depth: 1,
    sort: '-createdAt',
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Galleries"
        description="Manage before/after galleries and case studies."
        action={{
          label: "Add Gallery",
          href: "/webapp/content/galleries/new"
        }}
      />

      <GalleryList
        data={galleries.docs}
        totalPages={galleries.totalPages}
        currentPage={galleries.page || 1}
        totalItems={galleries.totalDocs}
      />
    </div>
  );
}

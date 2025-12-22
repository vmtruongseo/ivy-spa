import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import PageHeader from '@/components/admin/PageHeader';
import VideoList from './_components/VideoList';

export const dynamic = 'force-dynamic';

export default async function VideosPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const page = Number(resolvedSearchParams?.page) || 1;
  const limit = 10;

  const payload = await getPayloadClient();
  const videos = await payload.find({
    collection: 'videos',
    page,
    limit,
    depth: 1,
    sort: '-createdAt',
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Videos"
        description="Manage your video library."
        action={{
          label: "Add Video",
          href: "/webapp/content/videos/new"
        }}
      />

      <VideoList
        data={videos.docs}
        totalPages={videos.totalPages}
        currentPage={videos.page || 1}
        totalItems={videos.totalDocs}
      />
    </div>
  );
}

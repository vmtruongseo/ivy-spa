import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import PageHeader from '@/components/admin/PageHeader';
import ReviewList from './_components/ReviewList';

export const dynamic = 'force-dynamic';

export default async function ReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const page = Number(resolvedSearchParams?.page) || 1;
  const limit = 10;

  const payload = await getPayloadClient();
  const reviews = await payload.find({
    collection: 'reviews',
    page,
    limit,
    depth: 1,
    sort: '-date',
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reviews"
        description="Manage customer reviews and feedback."
        action={{
          label: "Add Review",
          href: "/webapp/marketing/reviews/new"
        }}
      />

      <ReviewList
        data={reviews.docs}
        totalPages={reviews.totalPages}
        currentPage={reviews.page || 1}
      />
    </div>
  );
}

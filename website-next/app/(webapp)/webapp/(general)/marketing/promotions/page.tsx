import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import PageHeader from '@/components/admin/PageHeader';
import PromotionList from './_components/PromotionList';

export const dynamic = 'force-dynamic';

export default async function PromotionsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const page = Number(resolvedSearchParams?.page) || 1;
  const limit = 10;

  const payload = await getPayloadClient();
  const promotions = await payload.find({
    collection: 'promotions',
    page,
    limit,
    sort: '-createdAt',
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Promotions"
        description="Manage sales and special offers."
        action={{
          label: "Create Promotion",
          href: "/webapp/marketing/promotions/new"
        }}
      />

      <PromotionList
        data={promotions.docs}
        totalPages={promotions.totalPages}
        currentPage={promotions.page || 1}
      />
    </div>
  );
}

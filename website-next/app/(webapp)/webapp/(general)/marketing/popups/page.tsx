import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import PageHeader from '@/components/admin/PageHeader';
import PopupList from './_components/PopupList';

export const dynamic = 'force-dynamic';

export default async function PopupsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const page = Number(resolvedSearchParams?.page) || 1;
  const limit = 10;

  const payload = await getPayloadClient();
  const popups = await payload.find({
    collection: 'popups',
    page,
    limit,
    sort: '-createdAt',
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Marketing Popups"
        description="Manage website popups and banners."
        action={{
          label: "Create Popup",
          href: "/webapp/marketing/popups/new"
        }}
      />

      <PopupList
        data={popups.docs}
        totalPages={popups.totalPages}
        currentPage={popups.page || 1}
      />
    </div>
  );
}

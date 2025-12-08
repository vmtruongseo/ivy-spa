import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import PageHeader from '@/components/admin/PageHeader';
import CashDrawerList from './_components/CashDrawerList';

export const dynamic = 'force-dynamic';

export default async function CashDrawersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const page = Number(resolvedSearchParams?.page) || 1;
  const limit = 20;

  const payload = await getPayloadClient();
  const drawers = await payload.find({
    collection: 'cash-drawers',
    page,
    limit,
    sort: '-openedAt',
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Cash Drawers"
        description="Manage daily cash flow and shift closings."
        action={{
          label: "Open Drawer",
          href: "/webapp/finance/cash-drawers/new"
        }}
      />

      <CashDrawerList
        data={drawers.docs}
        totalPages={drawers.totalPages}
        currentPage={drawers.page || 1}
      />
    </div>
  );
}

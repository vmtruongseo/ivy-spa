import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import PageHeader from '@/components/admin/PageHeader';
import VoucherList from './_components/VoucherList';

export const dynamic = 'force-dynamic';

export default async function VouchersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const page = Number(resolvedSearchParams?.page) || 1;
  const limit = 10;

  const payload = await getPayloadClient();
  const vouchers = await payload.find({
    collection: 'vouchers',
    page,
    limit,
    sort: '-createdAt',
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Gift Vouchers"
        description="Manage purchased gift cards and vouchers."
        action={{
          label: "Issue Voucher",
          href: "/webapp/marketing/vouchers/new"
        }}
      />

      <VoucherList
        data={vouchers.docs}
        totalPages={vouchers.totalPages}
        currentPage={vouchers.page || 1}
      />
    </div>
  );
}

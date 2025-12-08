import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import PageHeader from '@/components/admin/PageHeader';
import CouponList from './_components/CouponList';

export const dynamic = 'force-dynamic';

export default async function CouponsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const page = Number(resolvedSearchParams?.page) || 1;
  const limit = 10;

  const payload = await getPayloadClient();
  const coupons = await payload.find({
    collection: 'coupons',
    page,
    limit,
    sort: '-createdAt',
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Coupons"
        description="Manage discount codes and promotional offers."
        action={{
          label: "Create Coupon",
          href: "/webapp/marketing/coupons/new"
        }}
      />

      <CouponList
        data={coupons.docs}
        totalPages={coupons.totalPages}
        currentPage={coupons.page || 1}
      />
    </div>
  );
}

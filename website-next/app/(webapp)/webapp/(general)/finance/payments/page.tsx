import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import PageHeader from '@/components/admin/PageHeader';
import PaymentList from './_components/PaymentList';

export const dynamic = 'force-dynamic';

export default async function PaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const page = Number(resolvedSearchParams?.page) || 1;
  const limit = 20;

  const payload = await getPayloadClient();
  const payments = await payload.find({
    collection: 'payments',
    page,
    limit,
    sort: '-date',
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payments"
        description="Track incoming payments and transactions."
        action={{
          label: "Record Payment",
          href: "/webapp/finance/payments/new"
        }}
      />

      <PaymentList
        data={payments.docs}
        totalPages={payments.totalPages}
        currentPage={payments.page || 1}
      />
    </div>
  );
}

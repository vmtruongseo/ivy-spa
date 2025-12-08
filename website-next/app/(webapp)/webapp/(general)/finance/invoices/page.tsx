import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import PageHeader from '@/components/admin/PageHeader';
import InvoiceList from './_components/InvoiceList';

export const dynamic = 'force-dynamic';

export default async function InvoicesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const page = Number(resolvedSearchParams?.page) || 1;
  const limit = 20;

  const payload = await getPayloadClient();
  const invoices = await payload.find({
    collection: 'invoices',
    page,
    limit,
    sort: '-createdAt',
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Invoices"
        description="Manage customer invoices and billing."
        action={{
          label: "Create Invoice",
          href: "/webapp/finance/invoices/new"
        }}
      />

      <InvoiceList
        data={invoices.docs}
        totalPages={invoices.totalPages}
        currentPage={invoices.page || 1}
      />
    </div>
  );
}

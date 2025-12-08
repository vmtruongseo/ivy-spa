import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import PageHeader from '@/components/admin/PageHeader';
import TransactionList from './_components/TransactionList';

export const dynamic = 'force-dynamic';

export default async function TransactionsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const page = Number(resolvedSearchParams?.page) || 1;
  const limit = 20;

  const payload = await getPayloadClient();
  const transactions = await payload.find({
    collection: 'transactions',
    page,
    limit,
    sort: '-date',
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Transactions"
        description="View all financial transactions (Income & Expenses)."
        action={{
          label: "New Transaction",
          href: "/webapp/finance/transactions/new"
        }}
      />

      <TransactionList
        data={transactions.docs}
        totalPages={transactions.totalPages}
        currentPage={transactions.page || 1}
      />
    </div>
  );
}

import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import PageHeader from '@/components/admin/PageHeader';
import ExpenseList from './_components/ExpenseList';

export const dynamic = 'force-dynamic';

export default async function ExpensesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const page = Number(resolvedSearchParams?.page) || 1;
  const limit = 20;

  const payload = await getPayloadClient();
  const expenses = await payload.find({
    collection: 'expenses',
    page,
    limit,
    sort: '-date',
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Expenses"
        description="Track operational expenses and payments."
        action={{
          label: "Record Expense",
          href: "/webapp/finance/expenses/new"
        }}
      />

      <ExpenseList
        data={expenses.docs}
        totalPages={expenses.totalPages}
        currentPage={expenses.page || 1}
      />
    </div>
  );
}

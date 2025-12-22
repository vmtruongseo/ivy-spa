import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/admin/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from '@/lib/utils';

export default async function ExpenseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const payload = await getPayloadClient();

  // Fetch FinanceSettings for currency
  const financeSettings = await payload.findGlobal({ slug: 'finance-settings' }) as any;
  const currency = financeSettings?.currency?.code || 'CAD';

  let expense;
  try {
    expense = await payload.findByID({
      collection: 'expenses',
      id,
    });
  } catch (e) {
    notFound();
  }

  if (!expense) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        title={expense.title || `Expense #${expense.id}`}
        description={`ID: ${expense.id}`}
        backHref="/webapp/finance/expenses"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <span className="font-semibold">Amount:</span> {formatCurrency(expense.amount, currency)}
            </div>
            <div>
              <span className="font-semibold">Date:</span> {new Date(expense.date).toLocaleDateString()}
            </div>
            <div>
              <span className="font-semibold">Category:</span> <Badge variant="outline">{expense.category}</Badge>
            </div>
            <div>
              <span className="font-semibold">Status:</span> <Badge>{expense.status}</Badge>
            </div>
            <div>
              <span className="font-semibold">Notes:</span>
              <p className="mt-1 text-sm text-gray-600">{expense.notes}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Raw Data</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="bg-gray-100 p-4 rounded overflow-auto max-h-96 text-xs">
              {JSON.stringify(expense, null, 2)}
            </pre>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

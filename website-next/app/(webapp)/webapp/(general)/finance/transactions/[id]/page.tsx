import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/admin/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from '@/lib/utils';

export default async function TransactionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const payload = await getPayloadClient();

  // Fetch FinanceSettings for currency
  const financeSettings = await payload.findGlobal({ slug: 'finance-settings' }) as any;
  const currency = financeSettings?.currency?.code || 'CAD';

  let transaction;
  try {
    transaction = await payload.findByID({
      collection: 'transactions',
      id,
    });
  } catch (e) {
    notFound();
  }

  if (!transaction) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Transaction #${transaction.id}`}
        description={`Date: ${new Date(transaction.createdAt).toLocaleString()}`}
        backHref="/webapp/finance/transactions"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <span className="font-semibold">Amount:</span> {formatCurrency(transaction.amount, currency)}
            </div>
            <div>
              <span className="font-semibold">Type:</span> <Badge variant="outline">{transaction.type}</Badge>
            </div>
            <div>
              <span className="font-semibold">Reference:</span> {transaction.reference || 'N/A'}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Raw Data</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="bg-gray-100 p-4 rounded overflow-auto max-h-96 text-xs">
              {JSON.stringify(transaction, null, 2)}
            </pre>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

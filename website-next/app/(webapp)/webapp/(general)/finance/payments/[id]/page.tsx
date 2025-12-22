import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/admin/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from '@/lib/utils';

export default async function PaymentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const payload = await getPayloadClient();

  // Fetch FinanceSettings for currency
  const financeSettings = await payload.findGlobal({ slug: 'finance-settings' }) as any;
  const currency = financeSettings?.currency?.code || 'CAD';

  let payment;
  try {
    payment = await payload.findByID({
      collection: 'payments',
      id,
    });
  } catch (e) {
    notFound();
  }

  if (!payment) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Payment #${payment.id}`}
        description={`Transaction ID: ${payment.transactionId || 'N/A'}`}
        backHref="/webapp/finance/payments"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <span className="font-semibold">Amount:</span> {formatCurrency(payment.amount, currency)}
            </div>
            <div>
              <span className="font-semibold">Method:</span> <Badge variant="outline">{payment.method}</Badge>
            </div>
            <div>
              <span className="font-semibold">Status:</span> <Badge>{payment.status}</Badge>
            </div>
            <div>
              <span className="font-semibold">Date:</span> {new Date(payment.createdAt).toLocaleString()}
            </div>
            <div>
              <span className="font-semibold">Order:</span> {typeof payment.order === 'object' ? payment.order?.id : payment.order}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Raw Data</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="bg-gray-100 p-4 rounded overflow-auto max-h-96 text-xs">
              {JSON.stringify(payment, null, 2)}
            </pre>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

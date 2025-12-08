import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/admin/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from '@/lib/utils';

export default async function CommissionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const payload = await getPayloadClient();
  
  let commission;
  try {
    commission = await payload.findByID({
      collection: 'commission-records',
      id,
    });
  } catch (e) {
    notFound();
  }

  if (!commission) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Commission #${commission.id}`}
        description={`Staff: ${typeof commission.staff === 'object' ? commission.staff?.name : commission.staff}`}
        backHref="/webapp/finance/commission"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <span className="font-semibold">Amount:</span> {formatCurrency(commission.amount)}
            </div>
            <div>
              <span className="font-semibold">Type:</span> <Badge variant="outline">{commission.type}</Badge>
            </div>
            <div>
              <span className="font-semibold">Status:</span> <Badge>{commission.status}</Badge>
            </div>
             <div>
              <span className="font-semibold">Order:</span> {typeof commission.order === 'object' ? commission.order?.id : commission.order}
            </div>
             <div>
              <span className="font-semibold">Sale Value:</span> {commission.saleValue ? formatCurrency(commission.saleValue) : 'N/A'}
            </div>
             <div>
              <span className="font-semibold">Rate Used:</span> {commission.rateUsed ? `${commission.rateUsed}%` : 'N/A'}
            </div>
          </CardContent>
        </Card>

        <Card>
           <CardHeader>
            <CardTitle>Raw Data</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="bg-gray-100 p-4 rounded overflow-auto max-h-96 text-xs">
              {JSON.stringify(commission, null, 2)}
            </pre>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

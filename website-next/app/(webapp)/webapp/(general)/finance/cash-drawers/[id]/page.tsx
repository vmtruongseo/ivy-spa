import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/admin/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from '@/lib/utils';

export default async function CashDrawerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const payload = await getPayloadClient();

  // Fetch FinanceSettings for currency
  const financeSettings = await payload.findGlobal({ slug: 'finance-settings' }) as any;
  const currency = financeSettings?.currency?.code || 'CAD';

  let drawer;
  try {
    drawer = await payload.findByID({
      collection: 'cash-drawers',
      id,
    });
  } catch (e) {
    notFound();
  }

  if (!drawer) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Cash Drawer Session #${drawer.id}`}
        description={`Opened: ${new Date(drawer.openedAt).toLocaleString()}`}
        backHref="/webapp/finance/cash-drawers"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Session Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <span className="font-semibold">Status:</span> <Badge>{drawer.status}</Badge>
            </div>
            <div>
              <span className="font-semibold">Opened By:</span> {typeof drawer.openedBy === 'object' ? drawer.openedBy?.name : drawer.openedBy}
            </div>
            <div>
              <span className="font-semibold">Closed At:</span> {drawer.closedAt ? new Date(drawer.closedAt).toLocaleString() : 'Active'}
            </div>
            <div>
              <span className="font-semibold">Closed By:</span> {drawer.closedBy ? (typeof drawer.closedBy === 'object' ? drawer.closedBy?.name : drawer.closedBy) : '-'}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Totals</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <span className="font-semibold">Opening Balance:</span> {formatCurrency(drawer.openingBalance, currency)}
            </div>
            <div>
              <span className="font-semibold">Closing Balance:</span> {drawer.closingBalance ? formatCurrency(drawer.closingBalance, currency) : '-'}
            </div>
            <div>
              <span className="font-semibold">Discrepancy:</span> {drawer.discrepancy ? formatCurrency(drawer.discrepancy, currency) : '-'}
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Raw Data</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="bg-gray-100 p-4 rounded overflow-auto max-h-96 text-xs">
              {JSON.stringify(drawer, null, 2)}
            </pre>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

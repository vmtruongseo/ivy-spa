import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/admin/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function VoucherDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const payload = await getPayloadClient();
  
  let voucher;
  try {
    voucher = await payload.findByID({
      collection: 'vouchers',
      id,
    });
  } catch (e) {
    notFound();
  }

  if (!voucher) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        title={voucher.code}
        description={`Voucher ID: ${voucher.id}`}
        backHref="/webapp/marketing/vouchers"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <span className="font-semibold">Status:</span> <Badge>{voucher.status}</Badge>
            </div>
            <div>
              <span className="font-semibold">Value:</span> {voucher.value}
            </div>
             <div>
              <span className="font-semibold">Expiry:</span> {voucher.expiryDate ? new Date(voucher.expiryDate).toLocaleDateString() : 'N/A'}
            </div>
          </CardContent>
        </Card>

        <Card>
           <CardHeader>
            <CardTitle>Raw Data</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="bg-gray-100 p-4 rounded overflow-auto max-h-96 text-xs">
              {JSON.stringify(voucher, null, 2)}
            </pre>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

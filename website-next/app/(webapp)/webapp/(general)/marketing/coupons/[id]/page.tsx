import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/admin/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function CouponDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const payload = await getPayloadClient();
  
  let coupon;
  try {
    coupon = await payload.findByID({
      collection: 'coupons',
      id,
    });
  } catch (e) {
    notFound();
  }

  if (!coupon) notFound();

  const title = (coupon.title as any)?.en || (typeof coupon.title === 'string' ? coupon.title : 'Untitled');

  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        description={`Coupon ID: ${coupon.id}`}
        backHref="/webapp/marketing/coupons"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <span className="font-semibold">Status:</span> <Badge>{coupon.isActive ? 'Active' : 'Inactive'}</Badge>
            </div>
            <div>
              <span className="font-semibold">Code:</span> {coupon.code}
            </div>
             <div>
              <span className="font-semibold">Discount:</span> {coupon.value} {coupon.type === 'percentage' ? '%' : '$'}
            </div>
          </CardContent>
        </Card>

        <Card>
           <CardHeader>
            <CardTitle>Raw Data</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="bg-gray-100 p-4 rounded overflow-auto max-h-96 text-xs">
              {JSON.stringify(coupon, null, 2)}
            </pre>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

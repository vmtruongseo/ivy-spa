import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/admin/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function PromotionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const payload = await getPayloadClient();
  
  let promotion;
  try {
    promotion = await payload.findByID({
      collection: 'promotions',
      id,
    });
  } catch (e) {
    notFound();
  }

  if (!promotion) notFound();

  const title = (promotion.title as any)?.en || (typeof promotion.title === 'string' ? promotion.title : 'Untitled');

  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        description={`Promotion ID: ${promotion.id}`}
        backHref="/webapp/marketing/promotions"
        action={{
          label: "Edit Promotion",
          href: `/webapp/marketing/promotions/${id}/edit` // Placeholder
        }}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <span className="font-semibold">Status:</span> <Badge>{promotion.active ? 'Active' : 'Inactive'}</Badge>
            </div>
            <div>
              <span className="font-semibold">Discount Type:</span> {promotion.discountType}
            </div>
            <div>
              <span className="font-semibold">Discount Value:</span> {promotion.discountValue}
            </div>
          </CardContent>
        </Card>
        
        <Card>
           <CardHeader>
            <CardTitle>Raw Data</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="bg-gray-100 p-4 rounded overflow-auto max-h-96 text-xs">
              {JSON.stringify(promotion, null, 2)}
            </pre>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

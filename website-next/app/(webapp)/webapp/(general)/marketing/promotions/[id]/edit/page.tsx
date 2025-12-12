import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/admin/PageHeader';
import PromotionEditor from '../../_components/PromotionEditor';

export default async function EditPromotionPage({ params }: { params: Promise<{ id: string }> }) {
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

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Edit Promotion: ${promotion.title}`}
        description={`ID: ${promotion.id}`}
        backHref="/webapp/marketing/promotions"
      />
      <PromotionEditor mode="edit" initialData={promotion} />
    </div>
  );
}

import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/admin/PageHeader';
import PartnerEditor from '../_components/PartnerEditor';

export default async function PartnerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const payload = await getPayloadClient();
  
  let partner;
  try {
    partner = await payload.findByID({
      collection: 'partners',
      id,
    });
  } catch (e) {
    notFound();
  }

  if (!partner) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Edit Partner: ${partner.name}`}
        description={`ID: ${partner.id}`}
        backHref="/webapp/content/partners"
      />
      <PartnerEditor mode="edit" initialData={partner} />
    </div>
  );
}

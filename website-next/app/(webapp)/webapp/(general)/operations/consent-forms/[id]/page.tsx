import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { notFound } from 'next/navigation';
import ConsentFormEditor from '../../_components/ConsentFormEditor';

export default async function ConsentFormDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const payload = await getPayloadClient();

  let form;
  try {
    form = await payload.findByID({
      collection: 'consent-forms',
      id,
      locale: 'all',
    });
  } catch (e) {
    notFound();
  }

  if (!form) notFound();

  return (
    <div className="container mx-auto py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Edit Consent Form</h1>
        <p className="text-muted-foreground">
          Manage consent form details and scope.
        </p>
      </div>

      <ConsentFormEditor consentForm={form} />
    </div>
  );
}

import React from 'react';
import { ConsentFlow } from '@/modules/service-ops/components/Consent/ConsentFlow';

export default async function ConsentPage({
  params,
}: {
  params: Promise<{ bookingId: string }>;
}) {
  const { bookingId } = await params;

  return (
    <div className="container mx-auto py-8 px-4 max-w-4xl">
      <ConsentFlow bookingId={bookingId} />
    </div>
  );
}

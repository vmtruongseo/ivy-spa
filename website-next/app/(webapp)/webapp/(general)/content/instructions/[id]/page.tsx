import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { notFound } from 'next/navigation';
import InstructionEditor from '../_components/InstructionEditor';

export default async function InstructionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const payload = await getPayloadClient();

  let instruction: any = null;

  if (id !== 'new') {
    try {
      instruction = await payload.findByID({
        collection: 'instructions',
        id,
      });
    } catch (error) {
      notFound();
    }
  }

  return (
    <div className="space-y-6">
      <InstructionEditor instruction={instruction} />
    </div>
  );
}

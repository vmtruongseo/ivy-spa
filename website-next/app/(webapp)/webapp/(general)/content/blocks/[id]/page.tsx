import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { notFound } from 'next/navigation';
import BlockEditor from '../BlockEditor';

export default async function EditBlockPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const payload = await getPayloadClient();

  try {
    const block = await payload.findByID({
      collection: 'blocks',
      id,
    });

    if (!block) {
      notFound();
    }

    return <BlockEditor mode="edit" initialData={block} />;
  } catch (error) {
    notFound();
  }
}

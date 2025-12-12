import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { notFound } from 'next/navigation';
import MenuEditor from '../MenuEditor';

export default async function EditMenuPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const payload = await getPayloadClient();
  
  let menu;
  try {
    menu = await payload.findByID({
      collection: 'navigation',
      id,
      locale: 'all',
      depth: 1,
    });
  } catch (e) {
    notFound();
  }

  if (!menu) notFound();

  return <MenuEditor mode="edit" initialData={menu} />;
}

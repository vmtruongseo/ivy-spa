import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { notFound } from 'next/navigation';
import PageEditor from '../PageEditor';

export default async function EditPagePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const payload = await getPayloadClient();
  
  let pageVi, pageEn;
  try {
    // Fetch Vietnamese version
    pageVi = await payload.findByID({
      collection: 'pages',
      id,
      locale: 'vi',
    });

    // Fetch English version
    pageEn = await payload.findByID({
      collection: 'pages',
      id,
      locale: 'en',
    });
  } catch (e) {
    notFound();
  }

  if (!pageVi) notFound();

  return <PageEditor mode="edit" initialData={pageVi} initialDataEn={pageEn} />;
}

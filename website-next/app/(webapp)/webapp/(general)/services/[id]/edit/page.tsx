import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import ServiceEditor from '@/app/(webapp)/webapp/(general)/services/_components/ServiceEditor';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Edit Service | IVY Webapp',
  description: 'Edit service details.',
};

export default async function EditServicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const payload = await getPayloadClient();

  const service = await payload.findByID({
    collection: 'services',
    id,
    depth: 1,
  });

  if (!service) {
    notFound();
  }

  const { docs: categories } = await payload.find({
    collection: 'categories',
    limit: 100,
    sort: 'name',
  });

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 font-playfair">Edit Service</h1>
        <p className="text-gray-500">Update service information.</p>
      </div>
      
      <ServiceEditor 
        service={service} 
        categories={categories}
      />
    </div>
  );
}

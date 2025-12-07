import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import PackageBuilder from '../../create/_components/PackageBuilder';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Edit Package | IVY Webapp',
  description: 'Edit an existing treatment package.',
};

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EditPackagePage({ params }: PageProps) {
  const payload = await getPayloadClient();
  const { id } = await params;

  let packageData;
  try {
    packageData = await payload.findByID({
      collection: 'packages' as any,
      id: id,
      depth: 1,
    });
  } catch (error) {
    notFound();
  }

  if (!packageData) {
    notFound();
  }

  const { docs: services } = await payload.find({
    collection: 'services',
    limit: 1000,
    sort: 'name',
  });

  const { docs: products } = await payload.find({
    collection: 'products',
    limit: 1000,
    sort: 'name',
  });

  const { docs: categories } = await payload.find({
    collection: 'categories',
    limit: 100,
    sort: 'name',
  });

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 font-playfair">Edit Package</h1>
        <p className="text-gray-500">Update package details and items.</p>
      </div>
      
      <PackageBuilder 
        services={services} 
        products={products}
        categories={categories}
        initialData={packageData}
        isEditing={true}
      />
    </div>
  );
}

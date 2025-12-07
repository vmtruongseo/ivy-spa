import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import PackageBuilder from './_components/PackageBuilder';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Create Package | IVY Webapp',
  description: 'Create a new treatment package or combo.',
};

export default async function CreatePackagePage() {
  const payload = await getPayloadClient();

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
        <h1 className="text-2xl font-bold text-gray-900 font-playfair">Package Builder</h1>
        <p className="text-gray-500">Create bundles, treatment courses, and mixed combos.</p>
      </div>
      
      <PackageBuilder 
        services={services} 
        products={products}
        categories={categories}
      />
    </div>
  );
}

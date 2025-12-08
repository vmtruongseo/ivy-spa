import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import ProductEditor from '../../_components/ProductEditor';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Edit Product | IVY Webapp',
  description: 'Edit product details.',
};

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const payload = await getPayloadClient();

  const product = await payload.findByID({
    collection: 'products',
    id,
    depth: 1,
  });

  if (!product) {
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
        <h1 className="text-2xl font-bold text-gray-900 font-playfair">Edit Product</h1>
        <p className="text-gray-500">Update product information and inventory settings.</p>
      </div>
      
      <ProductEditor 
        product={{
          ...product,
          unit: product.unit || undefined,
        }} 
        categories={categories}
      />
    </div>
  );
}

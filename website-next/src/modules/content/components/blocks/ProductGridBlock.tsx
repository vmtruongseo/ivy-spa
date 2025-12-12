import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { Product } from '@/types/product';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';

interface ProductGridBlockProps {
  heading?: string;
  category?: any;
  limit?: number;
}

export const ProductGridBlock: React.FC<ProductGridBlockProps> = async ({ heading, category, limit = 8 }) => {
  const payload = await getPayloadClient();

  const where: any = {};
  if (category) {
    where.category = {
      equals: typeof category === 'string' ? category : category.id,
    };
  }

  const { docs: products } = await payload.find({
    collection: 'products',
    where,
    limit,
    locale: 'all',
  });

  return (
    <section className="py-12 bg-white">
      <div className="container mx-auto px-4">
        {heading && (
          <h2 className="text-3xl font-playfair font-bold text-ivy-ink mb-8 text-center">
            {heading}
          </h2>
        )}
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product: any) => (
            <div key={product.id} className="group relative bg-white rounded-lg border border-gray-100 hover:shadow-lg transition-all duration-300">
              <div className="aspect-square relative overflow-hidden rounded-t-lg bg-gray-50">
                {product.gallery?.[0]?.url ? (
                  <Image
                    src={product.gallery[0].url}
                    alt={product.name?.vi || 'Product'}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-300">
                    No Image
                  </div>
                )}
              </div>
              <div className="p-4">
                <h3 className="font-playfair font-bold text-lg text-ivy-ink mb-1 line-clamp-2">
                  {product.name?.vi}
                </h3>
                <p className="text-ivy-primary font-montserrat font-bold">
                  {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(product.price || 0)}
                </p>
                <Button className="w-full mt-4 bg-white text-ivy-primary border border-ivy-primary hover:bg-ivy-primary hover:text-white transition-colors">
                  Add to Cart
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

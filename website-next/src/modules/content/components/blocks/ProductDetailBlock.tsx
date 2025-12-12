import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import Image from 'next/image';
import { Button } from '@/components/ui/button';

interface ProductDetailBlockProps {
  product?: any;
  showRelated?: boolean;
}

export const ProductDetailBlock: React.FC<ProductDetailBlockProps> = async ({ product, showRelated }) => {
  if (!product) return null;

  // If product is just an ID, fetch it (though Payload usually populates it)
  let productData = product;
  if (typeof product === 'string') {
    const payload = await getPayloadClient();
    productData = await payload.findByID({
      collection: 'products',
      id: product,
      locale: 'all',
    });
  }

  return (
    <section className="py-12 bg-white">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Gallery */}
          <div className="relative aspect-square rounded-2xl overflow-hidden bg-gray-50">
             {productData.gallery?.[0]?.url ? (
                <Image
                  src={productData.gallery[0].url}
                  alt={productData.name?.vi || 'Product'}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-300">
                  No Image
                </div>
              )}
          </div>

          {/* Info */}
          <div className="flex flex-col justify-center">
            <h1 className="text-4xl font-playfair font-bold text-ivy-ink mb-4">
              {productData.name?.vi}
            </h1>
            <p className="text-2xl text-ivy-primary font-montserrat font-bold mb-6">
              {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(productData.price || 0)}
            </p>
            <div className="prose prose-sm mb-8 text-gray-600 font-futura" dangerouslySetInnerHTML={{ __html: productData.description?.vi || '' }} />
            
            <Button className="w-full md:w-auto px-8 py-6 text-lg bg-ivy-primary hover:bg-ivy-primary/90 text-white rounded-full">
              Add to Cart
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

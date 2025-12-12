import React from 'react';
import { Container } from '@/components/ui/container';
import { Button } from '@/components/ui/button';
import { getPayloadClient } from '@/lib/payload';
import { Package } from '@/payload-types';
import Link from 'next/link';

type PackagesListBlockProps = {
  heading?: string;
  subheading?: string;
  manualPackages?: Package[]; // Allow passing packages manually if needed
};

export const PackagesListBlock = async ({
  heading,
  subheading,
  manualPackages,
}: PackagesListBlockProps) => {
  let packages: Package[] = [];

  if (manualPackages) {
    packages = manualPackages;
  } else {
    const payload = await getPayloadClient();
    const { docs } = await payload.find({
      collection: 'packages',
      where: {
        isActive: {
          equals: true,
        },
      },
      limit: 6,
      sort: '-createdAt',
    });
    packages = docs;
  }

  return (
    <section className="py-20 bg-background">
      <Container>
        <div className="text-center mb-12">
          <h2 className="font-playfair text-3xl md:text-4xl font-bold mb-4">
            {heading || 'Gói Dịch Vụ Đặc Biệt'}
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            {subheading || 'Tiết kiệm hơn với các gói liệu trình kết hợp'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {packages && packages.length > 0 ? (
            packages.map((pkg) => (
              <div key={pkg.id} className="border rounded-xl p-6 hover:shadow-lg transition-shadow bg-card flex flex-col h-full">
                <div className="mb-4 relative aspect-video overflow-hidden rounded-lg bg-muted">
                   {typeof pkg.image === 'object' && pkg.image?.url ? (
                      <img 
                        src={pkg.image.url} 
                        alt={pkg.image.alt || pkg.name}
                        className="object-cover w-full h-full hover:scale-105 transition-transform duration-500"
                      />
                   ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                        No Image
                      </div>
                   )}
                </div>
                <h3 className="font-playfair text-xl font-bold mb-2">{pkg.name}</h3>
                <div className="flex items-baseline gap-2 mb-4">
                  <span className="text-2xl font-bold text-primary">
                    {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(pkg.price)}
                  </span>
                  {pkg.originalPrice && (
                    <span className="text-sm text-muted-foreground line-through">
                       {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(pkg.originalPrice)}
                    </span>
                  )}
                </div>
                <p className="text-muted-foreground mb-6 text-sm line-clamp-3 flex-grow">
                  {pkg.description || ''}
                </p>
                <Button className="w-full" asChild>
                  <Link href={`/packages/${pkg.id}`}>Xem Chi Tiết</Link>
                </Button>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-12 text-muted-foreground">
              Currently no packages available.
            </div>
          )}
        </div>
      </Container>
    </section>
  );
};

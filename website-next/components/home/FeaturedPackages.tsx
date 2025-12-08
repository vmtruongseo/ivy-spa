import React from 'react';
import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import { PackageCard } from '@/components/packages/PackageCard';
import { getPayloadClient } from '@/lib/payload';
import { Package } from '@/src/types/package-shim';

export default async function FeaturedPackages() {
  const payload = await getPayloadClient();
  const { docs: packages } = await payload.find({
    collection: 'packages' as any,
    limit: 3,
    where: {
        isActive: { equals: true }
    }
  });

  if (!packages || packages.length === 0) return null;

  return (
    <section className="py-20 bg-gradient-to-b from-white to-[#0ABAB5]/5">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="flex items-center justify-center gap-2 text-[#BF9850] font-bold mb-3">
            <Sparkles className="w-5 h-5" />
            <span className="uppercase tracking-wider text-sm">Best Value Offers</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-playfair font-bold text-gray-900 mb-6">
            Exclusive Treatment Packages
          </h2>
          <p className="text-gray-600 text-lg font-futura">
            Commit to your beauty journey with our curated packages. Save up to 30% and enjoy priority booking.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {packages.map((pkg) => (
            <div key={pkg.id} className="h-full">
              <PackageCard pkg={pkg as unknown as Package} />
            </div>
          ))}
        </div>

        <div className="text-center">
          <Link 
            href="/packages" 
            className="inline-flex items-center gap-2 text-ivy-primary font-bold hover:text-ivy-primary/80 transition-colors group uppercase tracking-wide text-sm"
          >
            <span>View All Packages</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </section>
  );
}

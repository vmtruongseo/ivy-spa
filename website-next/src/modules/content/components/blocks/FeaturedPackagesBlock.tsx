import React from 'react';
import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import { PackageCard } from '@/components/packages/PackageCard';
import { Package as PayloadPackage } from '@/payload-types';
import { mapPayloadToAppPackage } from '@/src/modules/service-ops/utils/mappers';
import { Package as AppPackage } from '@/src/types/package-shim';

type FeaturedPackagesBlockProps = {
  title: string;
  subtitle?: string;
  packages: {
    relationTo: 'packages';
    value: PayloadPackage | string;
  }[];
};

// Helper to extract localized value
const getLocalized = (value: any, fallback: string = ''): string => {
  if (!value) return fallback;
  if (typeof value === 'string') return value;
  if (typeof value === 'object') {
    // Try current locale order: en first for now
    return value.en || value.vi || fallback;
  }
  return fallback;
};

export const FeaturedPackagesBlock: React.FC<FeaturedPackagesBlockProps> = (props) => {
  const { title, subtitle, packages } = props;

  const mappedPackages = packages?.map(p => {
    if (typeof p.value === 'string') return null;
    return mapPayloadToAppPackage(p.value as PayloadPackage);
  }).filter((pkg): pkg is AppPackage => pkg !== null && !!pkg.id) || [];

  if (mappedPackages.length === 0) return null;

  return (
    <section className="py-20 bg-gradient-to-b from-white to-[#0ABAB5]/5">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="flex items-center justify-center gap-2 text-[#BF9850] font-bold mb-3">
            <Sparkles className="w-5 h-5" />
            <span className="uppercase tracking-wider text-sm">Best Value Offers</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-playfair font-bold text-gray-900 mb-6">
            {getLocalized(title)}
          </h2>
          <p className="text-gray-600 text-lg font-futura">
            {getLocalized(subtitle)}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {mappedPackages.map((pkg) => (
            <div key={pkg.id} className="h-full">
              <PackageCard pkg={pkg as any} />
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
};

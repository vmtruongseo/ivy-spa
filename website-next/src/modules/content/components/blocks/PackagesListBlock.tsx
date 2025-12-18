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

import { PackagesListLayout } from '@/components/packages/PackagesListLayout';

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

  return <PackagesListLayout heading={heading} subheading={subheading} packages={packages} />;
};

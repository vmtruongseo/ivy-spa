import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import PageHeader from '@/components/admin/PageHeader';
import HomeSliderEditor from './HomeSliderEditor';
import { HomePage } from '@/payload-types';

export const dynamic = 'force-dynamic';

export default async function HomeSliderPage() {
  const payload = await getPayloadClient();
  
  const homePage = await payload.findGlobal({
    slug: 'home-page',
    locale: 'all',
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Home Slider"
        description="Manage the hero slides on the home page."
      />

      <HomeSliderEditor initialData={homePage} />
    </div>
  );
}

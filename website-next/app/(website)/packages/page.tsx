import React from 'react';
import { Metadata } from 'next';
import { getPayloadClient } from '@/lib/payload';
import { Package } from '@/src/types/package-shim';
import { PackageCard } from '@/components/packages/PackageCard';
import { Sparkles } from 'lucide-react';
import { RenderBlocks } from '@/modules/content/components/RenderBlocks';

export const metadata: Metadata = {
  title: 'Gói Liệu Trình & Combo | IVY Beauty & Spa',
  description: 'Tiết kiệm hơn với các gói dịch vụ chuyên sâu và combo làm đẹp tại IVY Beauty & Spa.',
};

export default async function PackagesPage() {
  const payload = await getPayloadClient();

  // 1. Try to fetch Packages Page from 'Pages' collection
  let cmsPage = null;
  try {
    const result = await payload.find({
      collection: 'pages',
      where: {
        slug: {
          equals: 'packages',
        },
      },
      depth: 2,
    });
    if (result.docs.length > 0) {
      cmsPage = result.docs[0];
    }
  } catch (error) {
    console.error("Error fetching packages page from Pages collection:", error);
  }

  // If we have a layout from CMS, use it
  if (cmsPage && cmsPage.layout && cmsPage.layout.length > 0) {
    return (
      <main className="min-h-screen">
        <RenderBlocks layout={cmsPage.layout} />
      </main>
    );
  }
  
  const { docs: packages } = await payload.find({
    collection: 'packages' as any,
    where: {
        isActive: { equals: true }
    },
    limit: 100,
  });

  return (
    <div className="min-h-screen bg-[#FFFAFB]">
      {/* Hero Section */}
      <section className="relative py-20 bg-gradient-to-b from-[#0ABAB5]/5 to-[#FFFAFB] overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
            <div className="absolute top-10 right-10 w-64 h-64 bg-[#0ABAB5]/10 rounded-full blur-3xl" />
            <div className="absolute bottom-10 left-10 w-96 h-96 bg-[#BF9850]/10 rounded-full blur-3xl" />
        </div>
        
        <div className="container mx-auto px-4 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#BF9850]/10 text-[#BF9850] text-sm font-bold mb-6 border border-[#BF9850]/20">
            <Sparkles className="w-4 h-4" />
            <span>Tiết kiệm đến 30%</span>
          </div>
          <h1 className="font-playfair text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
            Gói Liệu Trình & Combo
          </h1>
          <p className="font-futura text-lg text-gray-600 max-w-2xl mx-auto">
            Giải pháp làm đẹp toàn diện với chi phí tối ưu. Cam kết hiệu quả điều trị và trải nghiệm thư giãn tuyệt vời.
          </p>
        </div>
      </section>

      {/* Packages Grid */}
      <section className="py-16 container mx-auto px-4">
        {packages.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {packages.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg as unknown as Package} lang="vi" />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-gray-500 text-lg">Hiện tại chưa có gói liệu trình nào đang hoạt động.</p>
          </div>
        )}
      </section>
    </div>
  );
}

import React from 'react';
import { Metadata } from 'next';
import AboutIntro from '@/components/about/AboutIntro';
import BrandStory from '@/components/about/BrandStory';
import ExpertTeam, { StaffMember } from '@/components/about/ExpertTeam';
import Facilities from '@/components/about/Facilities';
import AwardsShowcase from '@/components/about/AwardsShowcase';
import ContactSection from '@/components/about/ContactSection';
import { getPayloadClient } from '@/lib/payload';

// Helper to extract text from Lexical JSON
const extractTextFromLexical = (node: any): string => {
  if (!node) return '';
  if (typeof node === 'string') return node;
  if (node.text) return node.text;
  if (node.children && Array.isArray(node.children)) {
    return node.children.map(extractTextFromLexical).join('');
  }
  if (node.root && node.root.children) {
     return node.root.children.map(extractTextFromLexical).join('');
  }
  return '';
};

export const metadata: Metadata = {
  title: 'Về IVY Beauty & Spa - Câu Chuyện Thương Hiệu',
  description: 'Về IVY Beauty & Spa - Câu chuyện thương hiệu, đội ngũ chuyên gia, cơ sở vật chất và giải thưởng của thẩm mỹ viện chuẩn y khoa hàng đầu Việt Nam.',
};

export default async function AboutPage() {
  let staff: StaffMember[] = [];

  try {
    const payload = await getPayloadClient();
    const { docs } = await payload.find({
      collection: 'staff',
      limit: 100,
      locale: 'all',
    });

    if (docs.length > 0) {
      staff = docs.map((doc: any) => ({
        id: doc.id,
        name: doc.name?.vi || doc.name?.en || doc.name || '',
        title: doc.title?.vi || doc.title?.en || doc.title || doc.roles?.map((r: any) => (typeof r === 'string' ? r : r.name)).join(', ') || 'Staff',
        role: doc.title?.vi || doc.title?.en || doc.title || doc.roles?.map((r: any) => (typeof r === 'string' ? r : r.name)).join(', ') || 'Staff',
        avatar: doc.imageUrl || (doc.image?.url ? doc.image.url : '/images/staff/placeholder.jpg'),
        bio: extractTextFromLexical(doc.bio?.vi) || extractTextFromLexical(doc.bio) || '',
        specialties: doc.specialties?.map((s: any) => s.specialty?.vi || s.specialty?.en || s.specialty || '') || [],
        experience: doc.experience?.en || doc.experience?.vi || doc.experience || "",
        education:
          doc.education?.en || doc.education?.vi || doc.education || "",
        quote: doc.quote || '',
        featured: doc.featured || false,
      }));
    }
  } catch (e) {
    console.error("Failed to fetch staff", e);
  }

  return (
    <main className="min-h-screen bg-white">
      {/* Breadcrumb placeholder - In a real app this would be a component */}
      <div className="bg-ivy-bg py-4 border-b border-gray-100">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 text-sm font-futura text-gray-500">
            <span>Trang Chủ</span>
            <span>/</span>
            <span className="text-ivy-primary font-semibold">Về Chúng Tôi</span>
          </div>
        </div>
      </div>

      <AboutIntro />
      <BrandStory />
      <ExpertTeam staff={staff} />
      <Facilities />
      <AwardsShowcase />
      <ContactSection />
    </main>
  );
}

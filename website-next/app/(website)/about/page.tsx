import React from 'react';
import { Metadata } from 'next';
import AboutIntro from '@/components/about/AboutIntro';
import BrandStory from '@/components/about/BrandStory';
import ExpertTeam, { StaffMember } from '@/components/about/ExpertTeam';
import Facilities from '@/components/about/Facilities';
import AwardsShowcase from '@/components/about/AwardsShowcase';
import ContactSection from '@/components/about/ContactSection';
import { getPayloadClient } from '@/lib/payload';
import { Location } from '@/types/location';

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

// Helper to map Payload doc to Location
const mapPayloadToLocation = (doc: any): Location => {
  const getStr = (val: any) => typeof val === 'string' ? val : '';
  return {
    id: doc.id,
    name: {
      vi: doc.name?.vi || getStr(doc.name) || '',
      en: doc.name?.en || getStr(doc.name) || ''
    },
    address: {
      full: {
        vi: doc.address?.full?.vi || getStr(doc.address?.full) || '',
        en: doc.address?.full?.en || getStr(doc.address?.full) || ''
      }
    },
    phone: doc.phone || '',
    email: doc.email || '',
    hours: {
      vi: doc.hours?.monday?.display?.vi || '9:00 - 21:00',
      en: doc.hours?.monday?.display?.en || '9:00 AM - 9:00 PM'
    },
    coordinates: doc.coordinates,
    mapUrl: doc.mapUrl,
    embedUrl: doc.embedMapUrl,
    image: typeof doc.image === 'object' ? doc.image?.url : '',
    mainImageCaption: {
      vi: doc.mainImageCaption?.vi || '',
      en: doc.mainImageCaption?.en || ''
    },
    badge: {
      vi: doc.badge?.vi || '',
      en: doc.badge?.en || ''
    },
    amenities: Array.isArray(doc.amenities) ? doc.amenities.map((a: any) => ({
      icon: a.icon,
      label: {
        vi: a.label?.vi || '',
        en: a.label?.en || ''
      }
    })) : [],
    gallery: Array.isArray(doc.gallery) ? doc.gallery.map((g: any) => ({
      image: typeof g.image === 'object' ? g.image?.url : g.image,
      caption: {
        vi: g.caption?.vi || '',
        en: g.caption?.en || ''
      }
    })) : []
  };
};

export const metadata: Metadata = {
  title: 'Về IVY Beauty & Spa - Câu Chuyện Thương Hiệu',
  description: 'Về IVY Beauty & Spa - Câu chuyện thương hiệu, đội ngũ chuyên gia, cơ sở vật chất và giải thưởng của thẩm mỹ viện chuẩn y khoa hàng đầu Việt Nam.',
};

export default async function AboutPage() {
  let staff: StaffMember[] = [];
  let locations: Location[] = [];

  try {
    const payload = await getPayloadClient();
    
    // Fetch Staff
    const { docs: staffDocs } = await payload.find({
      collection: 'staff',
      limit: 100,
      locale: 'all',
    });

    if (staffDocs.length > 0) {
      staff = staffDocs.map((doc: any) => {
        const getStr = (val: any) => typeof val === 'string' ? val : '';
        return {
          id: doc.id,
          name: doc.name?.vi || doc.name?.en || getStr(doc.name) || '',
          title: doc.title?.vi || doc.title?.en || getStr(doc.title) || doc.roles?.map((r: any) => (typeof r === 'string' ? r : r.name)).join(', ') || 'Staff',
          role: doc.title?.vi || doc.title?.en || getStr(doc.title) || doc.roles?.map((r: any) => (typeof r === 'string' ? r : r.name)).join(', ') || 'Staff',
          avatar: doc.imageUrl || (doc.image?.url ? doc.image.url : '/images/staff/placeholder.jpg'),
          bio: extractTextFromLexical(doc.bio?.vi) || extractTextFromLexical(doc.bio) || '',
          specialties: doc.specialties?.map((s: any) => s.specialty?.vi || s.specialty?.en || getStr(s.specialty) || '') || [],
          experience: doc.experience?.en || doc.experience?.vi || getStr(doc.experience) || "",
          education:
            doc.education?.en || doc.education?.vi || getStr(doc.education) || "",
          quote: doc.quote || '',
          featured: doc.featured || false,
        };
      });
    }

    // Fetch Locations
    const { docs: locationDocs } = await payload.find({
      collection: 'locations',
      sort: 'order',
      locale: 'all',
    });

    if (locationDocs.length > 0) {
      locations = locationDocs.map(mapPayloadToLocation);
    }

  } catch (e) {
    console.error("Failed to fetch data", e);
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
      <Facilities locations={locations} />
      <AwardsShowcase />
      <ContactSection />
    </main>
  );
}

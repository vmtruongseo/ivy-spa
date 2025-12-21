import React from 'react';
import { Metadata } from 'next';
import ContactLocations from '@/components/contact/ContactLocations';
import ContactMap from '@/components/contact/ContactMap';
import { PreFooterCTA } from '@/components/layout/PreFooterCTA';
import { Container } from '@/components/ui/container';
import { getPayloadClient } from '@/lib/payload';
import { Location } from '@/types/location';
import { LOCATIONS as DUMMY_LOCATIONS } from '@/data/locations';
import { RenderBlocks } from '@/modules/content/components/RenderBlocks';

export const metadata: Metadata = {
  title: 'Hệ Thống Chi Nhánh | IVY Beauty & Spa',
  description: 'Hệ thống 3 chi nhánh IVY Beauty & Spa tại TP.HCM. Không gian sang trọng, trang thiết bị hiện đại, vị trí thuận tiện.',
};

// Helper to map Payload doc to Location
const mapPayloadToLocation = (doc: any): Location => {
  return {
    id: doc.id,
    name: {
      vi: doc.name?.vi || doc.name || '',
      en: doc.name?.en || doc.name || ''
    },
    address: {
      full: {
        vi: doc.address?.full?.vi || doc.address?.full || '',
        en: doc.address?.full?.en || doc.address?.full || ''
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
    image: typeof doc.image === 'object' ? doc.image?.url : ''
  };
};

export default async function LocationsPage() {
  const payload = await getPayloadClient();

  // 1. Try to fetch Locations Page from 'Pages' collection
  let cmsPage: any = null;
  try {
    const result = await payload.find({
      collection: 'pages',
      where: {
        slug: {
          equals: 'locations',
        },
      },
      depth: 2,
    });
    if (result.docs.length > 0) {
      cmsPage = result.docs[0];
    }
  } catch (error) {
    console.error("Error fetching locations page from Pages collection:", error);
  }

  // If we have a layout from CMS, use it
  if (cmsPage && cmsPage.layout && cmsPage.layout.length > 0) {
    return (
      <main className="min-h-screen">
        <RenderBlocks layout={cmsPage.layout} />
      </main>
    );
  }

  let locations: Location[] = [];

  try {
    const { docs } = await payload.find({
      collection: 'locations',
      sort: 'order',
      where: {
        type: {
          not_equals: 'virtual'
        }
      }
    });

    if (docs.length > 0) {
      locations = docs.map(mapPayloadToLocation);
    } else {
      locations = DUMMY_LOCATIONS.filter(l => l.type !== 'virtual').map(l => ({
        id: l.id,
        name: l.name,
        address: {
          ...l.address,
          full: l.address.full
        },
        phone: l.phone,
        email: l.email,
        hours: {
          vi: l.hours.monday?.display?.vi || '9:00 - 21:00',
          en: l.hours.monday?.display?.en || '9:00 AM - 9:00 PM'
        },
        coordinates: l.googleMaps.coordinates,
        mapUrl: l.googleMaps.url,
        embedUrl: l.googleMaps.embedUrl,
        image: ''
      }));
    }
  } catch (e) {
    console.error("Failed to fetch locations", e);
    locations = DUMMY_LOCATIONS.filter(l => l.type !== 'virtual').map(l => ({
      id: l.id,
      name: l.name,
      address: {
        ...l.address,
        full: l.address.full
      },
      phone: l.phone,
      email: l.email,
      hours: {
        vi: l.hours.monday?.display?.vi || '9:00 - 21:00',
        en: l.hours.monday?.display?.en || '9:00 AM - 9:00 PM'
      },
      coordinates: l.googleMaps.coordinates,
      mapUrl: l.googleMaps.url,
      embedUrl: l.googleMaps.embedUrl,
      image: ''
    }));
  }

  return (
    <main className="min-h-screen bg-white pt-20">
      {/* Hero Section */}
      <section className="relative bg-ivy-primary/5 py-20 mb-12">
        <Container>
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h1 className="text-4xl md:text-5xl font-bold font-playfair text-gray-900">
              Hệ Thống Chi Nhánh
            </h1>
            <p className="text-lg text-gray-600 font-futura leading-relaxed">
              3 chi nhánh đẳng cấp tại TP.HCM, được trang bị công nghệ hiện đại và đội ngũ chuyên gia hàng đầu.
            </p>
          </div>
        </Container>
      </section>

      {/* Locations List */}
      <section className="pb-20">
        <Container>
          <ContactLocations locations={locations} />
        </Container>
      </section>

      {/* Map */}
      <ContactMap embedUrl={locations[0]?.embedUrl} />

      <PreFooterCTA />
    </main>
  );
}

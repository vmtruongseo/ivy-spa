import React from 'react';
import { Metadata } from 'next';
import ContactHero from '@/components/contact/ContactHero';
import ContactForm from '@/components/contact/ContactForm';
import ContactLocations from '@/components/contact/ContactLocations';
import ContactMap from '@/components/contact/ContactMap';
import ContactAlternative from '@/components/contact/ContactAlternative';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { getPayloadClient } from '@/lib/payload';
import { Location } from '@/types/location';
import { LOCATIONS as DUMMY_LOCATIONS } from '@/data/locations';

export const metadata: Metadata = {
  title: 'Liên Hệ | IVY Beauty & Spa',
  description: 'Liên hệ IVY Beauty & Spa qua hotline 0908 925 365, Zalo, Messenger, Email. 3 chi nhánh tại TP.HCM sẵn sàng phục vụ bạn 9h-21h mỗi ngày.',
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

export default async function ContactPage() {
  let locations: Location[] = [];
  let categories: any[] = [];

  try {
    const payload = await getPayloadClient();
    
    const [locationsRes, categoriesRes] = await Promise.all([
      payload.find({
        collection: 'locations',
        sort: 'order',
        where: {
          type: {
            not_equals: 'virtual'
          }
        }
      }),
      payload.find({
        collection: 'categories',
      })
    ]);

    if (locationsRes.docs.length > 0) {
      locations = locationsRes.docs.map(mapPayloadToLocation);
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

    categories = categoriesRes.docs;

  } catch (e) {
    console.error("Failed to fetch data", e);
    // Fallback in case of error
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
    <main className="min-h-screen bg-white">
      <div className="container mx-auto px-6">
        <Breadcrumb items={[{ label: 'Liên Hệ' }]} />
      </div>

      <ContactHero />
      
      <section className="py-12 lg:py-20">
        <div className="container mx-auto px-6 max-w-[1200px]">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
            <div id="contact-form-section" className="scroll-mt-24">
              <ContactForm locations={locations} categories={categories} />
            </div>
            <div id="branch-locations" className="scroll-mt-24">
              <ContactLocations locations={locations} />
            </div>
          </div>
        </div>
      </section>

      <ContactMap embedUrl={locations[0]?.embedUrl} />
      <ContactAlternative />
    </main>
  );
}

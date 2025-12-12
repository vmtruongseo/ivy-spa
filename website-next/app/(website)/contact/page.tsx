import React from 'react';
import { Metadata } from 'next';
import { getPayloadClient } from '@/lib/payload';
import { RenderBlocks } from '@/modules/content/components/RenderBlocks';
import ContactHero from '@/components/contact/ContactHero';
import ContactForm from '@/components/contact/ContactForm';
import ContactLocations from '@/components/contact/ContactLocations';
import ContactMap from '@/components/contact/ContactMap';
import ContactAlternative from '@/components/contact/ContactAlternative';

export const metadata: Metadata = {
  title: 'Liên Hệ | IVY Beauty & Spa',
  description: 'Liên hệ IVY Beauty & Spa qua hotline 0908 925 365, Zalo, Messenger, Email. 3 chi nhánh tại TP.HCM sẵn sàng phục vụ bạn 9h-21h mỗi ngày.',
};

export default async function ContactPage() {
  const payload = await getPayloadClient();

  // Try to fetch the dynamic 'contact' page content first
  const { docs } = await payload.find({
    collection: 'pages',
    where: {
      slug: {
        equals: 'contact',
      },
    },
    locale: 'vi', // Default to VI for now, or handle locale if needed
  });

  const page = docs[0];

  if (page && page.layout && page.layout.length > 0) {
    return (
      <main className="min-h-screen bg-white">
        <RenderBlocks layout={page.layout as any[]} />
      </main>
    );
  }

  // Fallback to hardcoded components if no page content found
  // Fetch Locations
  const { docs: locations } = await payload.find({
    collection: 'locations',
    where: {
      type: {
        equals: 'physical',
      },
    },
    sort: 'order',
    locale: 'all', // Fetch all locales to get full objects
  });

  // Fetch Categories (for service selection in form)
  const { docs: categories } = await payload.find({
    collection: 'categories',
    sort: 'order',
    locale: 'all', // Fetch all locales to get full objects
  });

  return (
    <main className="min-h-screen bg-white">
      {/* Hero Section */}
      <ContactHero />

      {/* Contact Form & Info Grid */}
      <section className="py-12 md:py-16 lg:py-20 pt-0" id="contact-form-section">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-8 lg:gap-12">
            {/* Left Column: Contact Form */}
            <ContactForm locations={locations as any} categories={categories as any} />

            {/* Right Column: Locations List */}
            <ContactLocations locations={locations as any} />
          </div>
        </div>
      </section>

      {/* Map Section */}
      <ContactMap />

      {/* Alternative Channels */}
      <ContactAlternative />
    </main>
  );
}

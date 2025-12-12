'use client';

import React, { useEffect, useState } from 'react';
import { useLanguage } from '@/components/features/language/LanguageContext';
import { Location } from '@/types/location';
import { cn } from '@/lib/utils';

export const ContactLocationsBlock = ({ block }: { block: any }) => {
  const { language } = useLanguage();
  const { title, description } = block;
  const [locations, setLocations] = useState<Location[]>([]);

  useEffect(() => {
    // Fetch locations from API
    const fetchLocations = async () => {
      try {
        const res = await fetch('/api/locations');
        const data = await res.json();
        if (data.docs) {
            // Map payload docs to Location type if needed, or use as is if API returns correct shape
            // Assuming API returns Payload docs, we need to map them
            const mappedLocations = data.docs.map((doc: any) => ({
                id: doc.id,
                name: doc.name,
                address: doc.address,
                phone: doc.phone,
                email: doc.email,
                hours: doc.openingHours,
                coordinates: doc.coordinates,
                mapUrl: doc.mapUrl,
                embedUrl: doc.embedMapUrl,
                image: doc.image?.url
            }));
            setLocations(mappedLocations);
        }
      } catch (error) {
        console.error('Failed to fetch locations', error);
      }
    };

    fetchLocations();
  }, []);

  const getLocalizedContent = (content: any) => {
    if (typeof content === 'string') return content;
    if (content && typeof content === 'object' && language in content) {
      return content[language];
    }
    return content?.en || content?.vi || '';
  };

  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-6">
        <div className="text-center mb-12">
          <h2 className="font-playfair text-3xl font-bold text-ivy-ink mb-3">
            {getLocalizedContent(title)}
          </h2>
          <p className="text-gray-600 font-futura max-w-2xl mx-auto">
            {getLocalizedContent(description)}
          </p>
        </div>

        <div className="space-y-6 max-w-4xl mx-auto">
          {locations.map((loc, index) => (
            <div 
              key={loc.id} 
              className={cn(
                "bg-white rounded-xl p-6 transition-all duration-300",
                index === 0 
                  ? "border-2 border-ivy-gold shadow-lg shadow-ivy-gold/10" 
                  : "border border-gray-100 shadow-sm hover:shadow-md"
              )}
            >
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
                <div className="space-y-4 flex-1">
                  <h3 className="font-playfair text-xl font-bold text-ivy-ink">
                    IVY Beauty & Spa - {getLocalizedContent(loc.name)}
                  </h3>
                  <div className="space-y-2 text-gray-600">
                    <p>{getLocalizedContent(loc.address?.full)}</p>
                    <p>Hotline: {loc.phone}</p>
                    <p>Email: {loc.email}</p>
                    {loc.hours && <p>Hours: {getLocalizedContent(loc.hours)}</p>}
                  </div>
                </div>
                {/* Map Embed or Image could go here */}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

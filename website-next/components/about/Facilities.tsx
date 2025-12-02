'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { MapPin, Clock, Phone, Mail, Car, Wifi, Coffee, Accessibility, Info, Star, Utensils } from 'lucide-react';
import { Location } from '@/types/location';
import { useLanguage } from '@/components/features/language/LanguageContext';

const ICON_MAP: Record<string, any> = {
  car: Car,
  wifi: Wifi,
  coffee: Coffee,
  accessibility: Accessibility,
  utensils: Utensils,
  info: Info,
};

interface FacilitiesProps {
  locations: Location[];
}

export default function Facilities({ locations }: FacilitiesProps) {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState<string>('');

  useEffect(() => {
    if (locations && locations.length > 0 && !activeTab) {
      setActiveTab(locations[0].id);
    }
  }, [locations, activeTab]);

  if (!locations || locations.length === 0) return null;

  const activeLocation = locations.find(l => l.id === activeTab) || locations[0];

  return (
    <section className="py-24 bg-white">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-ivy-primary font-montserrat text-sm font-semibold uppercase tracking-widest mb-4 block">
            {language === 'vi' ? 'Không Gian Sang Trọng' : 'Luxurious Space'}
          </span>
          <h2 className="text-4xl md:text-5xl font-playfair font-bold text-ivy-text mb-6">
            {language === 'vi' ? 'Cơ Sở ' : 'World Class '}
            <span className="text-ivy-gold">{language === 'vi' ? 'Đẳng Cấp' : 'Facilities'}</span>
            {language === 'vi' ? ' Của IVY' : ' of IVY'}
          </h2>
          <p className="text-lg text-gray-600 font-futura">
            {language === 'vi' 
              ? '3 chi nhánh tại Greater Toronto Area với không gian hiện đại, trang thiết bị công nghệ cao nhập khẩu từ Hàn Quốc và Châu Âu.'
              : '3 locations in the Greater Toronto Area with modern spaces, high-tech equipment imported from Korea and Europe.'}
          </p>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap justify-center gap-4 mb-12">
          {locations.map((location) => (
            <button
              key={location.id}
              onClick={() => setActiveTab(location.id)}
              className={`flex items-center gap-2 px-6 py-3 rounded-full font-montserrat font-semibold transition-all ${
                activeTab === location.id
                  ? 'bg-ivy-primary text-white shadow-lg transform -translate-y-1'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <MapPin className="w-4 h-4" />
              {location.name[language] || location.name.vi}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="grid lg:grid-cols-3 gap-12 animate-fadeIn">
          {/* Info Card */}
          <div className="lg:col-span-1">
            <div className="bg-ivy-bg rounded-2xl p-8 h-full border border-gray-100 shadow-sm">
              <div className="mb-8">
                <h3 className="text-2xl font-playfair font-bold text-ivy-text mb-2">
                  {activeLocation.name[language] || activeLocation.name.vi}
                </h3>
                {activeLocation.badge && (
                  <div className="inline-flex items-center gap-1 bg-ivy-gold/10 text-ivy-gold px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide">
                    <Star className="w-3 h-3 fill-current" />
                    {activeLocation.badge[language] || activeLocation.badge.vi}
                  </div>
                )}
              </div>

              <div className="space-y-6 mb-8">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-ivy-primary mt-1 flex-shrink-0" />
                  <span className="text-gray-700 font-futura">
                    {activeLocation.address.full[language] || activeLocation.address.full.vi}
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-ivy-primary mt-1 flex-shrink-0" />
                  <span className="text-gray-700 font-futura">
                    {activeLocation.hours?.[language] || activeLocation.hours?.vi}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-ivy-primary flex-shrink-0" />
                  <span className="text-gray-700 font-futura">{activeLocation.phone}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-ivy-primary flex-shrink-0" />
                  <span className="text-gray-700 font-futura">{activeLocation.email}</span>
                </div>
              </div>

              <div className="pt-8 border-t border-gray-200">
                <h4 className="font-bold text-gray-900 mb-4 font-montserrat text-sm uppercase">
                  {language === 'vi' ? 'Tiện Nghi' : 'Amenities'}
                </h4>
                <div className="flex flex-wrap gap-3">
                  {activeLocation.amenities?.map((amenity, idx) => {
                    const Icon = ICON_MAP[amenity.icon] || Info;
                    return (
                      <div key={idx} className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg text-sm text-gray-600 shadow-sm border border-gray-100">
                        <Icon className="w-4 h-4 text-ivy-primary" />
                        <span>{amenity.label[language] || amenity.label.vi}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Gallery */}
          <div className="lg:col-span-2 space-y-4">
            {/* Main Image */}
            <div className="relative h-[400px] rounded-2xl overflow-hidden group">
              {activeLocation.image ? (
                <Image
                  src={typeof activeLocation.image === 'string' ? activeLocation.image : activeLocation.image.url}
                  alt={activeLocation.name.vi}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
              ) : (
                <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                  <span className="text-gray-400">No Image</span>
                </div>
              )}
              
              {activeLocation.mainImageCaption && (
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-6">
                  <div className="flex items-center gap-2 text-white/90">
                    <Info className="w-4 h-4" />
                    <span className="text-sm font-medium">
                      {activeLocation.mainImageCaption[language] || activeLocation.mainImageCaption.vi}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Grid Images */}
            {activeLocation.gallery && activeLocation.gallery.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {activeLocation.gallery.map((item, idx) => (
                  <div key={idx} className="relative h-32 rounded-xl overflow-hidden group cursor-pointer">
                    <Image
                      src={typeof item.image === 'string' ? item.image : item.image.url}
                      alt={item.caption?.vi || 'Gallery Image'}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    {item.caption && (
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center p-2 text-center">
                        <span className="text-white text-xs font-bold">
                          {item.caption[language] || item.caption.vi}
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

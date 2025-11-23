'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { MapPin, Clock, Phone, Mail, Car, Wifi, Coffee, Accessibility, Info, Star, Utensils } from 'lucide-react';

const locations = [
  {
    id: 'branch-1',
    name: 'Mississauga',
    label: 'Main Location',
    badge: 'Flagship Store',
    address: '800 Dundas Street E., Unit 101, Mississauga ON, L4Y 2B6',
    hours: '10:00 AM – 7:30 PM (Mon-Fri) | 10:00 AM – 7:00 PM (Sat) | 11:00 AM – 6:00 PM (Sun)',
    phone: '905-232-7899',
    email: 'IvyBeautyAndSpa@gmail.com',
    amenities: [
      { icon: Car, label: 'Free Parking' },
      { icon: Wifi, label: 'Free WiFi' },
      { icon: Coffee, label: 'Relaxation Area' },
      { icon: Accessibility, label: 'Wheelchair Access' }
    ],
    images: {
      main: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=1000&h=700&q=80&fit=crop',
      mainCaption: 'Khu vực lễ tân sang trọng với thiết kế Tiffany Blue đặc trưng',
      gallery: [
        { src: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=600&h=400&q=80&fit=crop', label: 'Phòng Điều Trị VIP' },
        { src: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=600&h=400&q=80&fit=crop', label: 'Khu Laser & Công Nghệ' },
        { src: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=600&h=400&q=80&fit=crop', label: 'Khu Chờ Thư Giãn' },
        { src: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=600&h=400&q=80&fit=crop', label: 'Thiết Bị Hiện Đại' }
      ]
    }
  },
  {
    id: 'branch-2',
    name: 'North York',
    label: 'North York',
    badge: 'Premium Location',
    address: '3240 Dufferin Street, Unit 7, North York, ON, M6A 2T3',
    hours: '10:00 AM – 7:00 PM (Mon-Sat) | 11:00 AM – 6:00 PM (Sun)',
    phone: '416-789-9999',
    email: 'IvyBeautyAndSpa@gmail.com',
    amenities: [
      { icon: Car, label: 'Free Parking' },
      { icon: Wifi, label: 'Free WiFi' },
      { icon: Utensils, label: 'Minibar' }
    ],
    images: {
      main: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1000&h=700&q=80&fit=crop',
      mainCaption: 'Không gian rộng rãi, thoáng đãng với ánh sáng tự nhiên',
      gallery: [
        { src: 'https://images.unsplash.com/photo-1519415387722-a1c3bbef716c?w=600&h=400&q=80&fit=crop', label: 'Phòng Phun Xăm Thẩm Mỹ' },
        { src: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=600&h=400&q=80&fit=crop', label: 'Khu Spa & Massage' },
        { src: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=600&h=400&q=80&fit=crop', label: 'Phòng Chờ VIP' },
        { src: 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=600&h=400&q=80&fit=crop', label: 'Khu Chăm Sóc Da Mặt' }
      ]
    }
  },
  {
    id: 'branch-3',
    name: 'Scarborough',
    label: 'Scarborough',
    badge: 'New Location',
    address: '3280 Midland Ave, Unit 19 & 20, Scarborough, ON',
    hours: '10:00 AM – 7:00 PM (Daily)',
    phone: '416-397-1999',
    email: 'IvyBeautyAndSpa@gmail.com',
    amenities: [
      { icon: Car, label: 'Free Parking' },
      { icon: Wifi, label: 'Free WiFi' },
      { icon: Coffee, label: 'Tea & Coffee' }
    ],
    images: {
      main: 'https://images.unsplash.com/photo-1554196346-b98504648c86?w=1000&h=700&q=80&fit=crop',
      mainCaption: 'Chi nhánh mới nhất với trang thiết bị hiện đại bậc nhất',
      gallery: [
        { src: 'https://images.unsplash.com/photo-1519415387722-a1c3bbef716c?w=600&h=400&q=80&fit=crop', label: 'Phòng Tư Vấn' },
        { src: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=600&h=400&q=80&fit=crop', label: 'Phòng Điều Trị Laser' },
        { src: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=600&h=400&q=80&fit=crop', label: 'Khu Vực Check-in' },
        { src: 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=600&h=400&q=80&fit=crop', label: 'Góc Thư Giãn' }
      ]
    }
  }
];

export default function Facilities() {
  const [activeTab, setActiveTab] = useState(locations[0].id);
  const activeLocation = locations.find(l => l.id === activeTab) || locations[0];

  return (
    <section className="py-24 bg-white">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-ivy-primary font-montserrat text-sm font-semibold uppercase tracking-widest mb-4 block">
            Không Gian Sang Trọng
          </span>
          <h2 className="text-4xl md:text-5xl font-playfair font-bold text-ivy-text mb-6">
            Cơ Sở <span className="text-ivy-gold">Đẳng Cấp</span> Của IVY
          </h2>
          <p className="text-lg text-gray-600 font-futura">
            3 chi nhánh tại Greater Toronto Area với không gian hiện đại, 
            trang thiết bị công nghệ cao nhập khẩu từ Hàn Quốc và Châu Âu.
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
              {location.name}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="grid lg:grid-cols-3 gap-12 animate-fadeIn">
          {/* Info Card */}
          <div className="lg:col-span-1">
            <div className="bg-ivy-bg rounded-2xl p-8 h-full border border-gray-100 shadow-sm">
              <div className="mb-8">
                <h3 className="text-2xl font-playfair font-bold text-ivy-text mb-2">{activeLocation.name}</h3>
                <div className="inline-flex items-center gap-1 bg-ivy-gold/10 text-ivy-gold px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide">
                  <Star className="w-3 h-3 fill-current" />
                  {activeLocation.badge}
                </div>
              </div>

              <div className="space-y-6 mb-8">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-ivy-primary mt-1 flex-shrink-0" />
                  <span className="text-gray-700 font-futura">{activeLocation.address}</span>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-ivy-primary mt-1 flex-shrink-0" />
                  <span className="text-gray-700 font-futura">{activeLocation.hours}</span>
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
                <h4 className="font-bold text-gray-900 mb-4 font-montserrat text-sm uppercase">Tiện Nghi</h4>
                <div className="flex flex-wrap gap-3">
                  {activeLocation.amenities.map((amenity, idx) => {
                    const Icon = amenity.icon;
                    return (
                      <div key={idx} className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg text-sm text-gray-600 shadow-sm border border-gray-100">
                        <Icon className="w-4 h-4 text-ivy-primary" />
                        <span>{amenity.label}</span>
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
              <Image
                src={activeLocation.images.main}
                alt={activeLocation.name}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-6">
                <div className="flex items-center gap-2 text-white/90">
                  <Info className="w-4 h-4" />
                  <span className="text-sm font-medium">{activeLocation.images.mainCaption}</span>
                </div>
              </div>
            </div>

            {/* Grid Images */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {activeLocation.images.gallery.map((img, idx) => (
                <div key={idx} className="relative h-32 rounded-xl overflow-hidden group cursor-pointer">
                  <Image
                    src={img.src}
                    alt={img.label}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center p-2 text-center">
                    <span className="text-white text-xs font-bold">{img.label}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

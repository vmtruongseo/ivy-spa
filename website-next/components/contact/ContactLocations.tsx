"use client";

import React from "react";
import Image from "next/image";
import { MapPin, Phone, Mail, Clock, ExternalLink } from "lucide-react";
import { Location } from "@/types/location";
import { Button } from "@/components/ui/button";
import { useBooking } from "@/components/features/booking/BookingContext";

interface ContactLocationsProps {
  locations?: Location[];
}

export default function ContactLocations({ locations = [] }: ContactLocationsProps) {
  const { openBooking } = useBooking();

  if (locations.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        Đang cập nhật thông tin chi nhánh...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-playfair text-3xl font-bold text-ivy-ink mb-6">Thông Tin Liên Hệ</h2>
        <p className="text-gray-600 mb-8 font-futura">
          Hệ thống chi nhánh IVY Beauty & Spa tại TP.HCM. Vui lòng liên hệ hotline hoặc đến trực tiếp để được tư vấn nhanh nhất.
        </p>
      </div>

      <div className="space-y-8">
        {locations.map((loc) => (
          <div key={loc.id} className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all overflow-hidden group">
            {/* Image Section */}
            {loc.image && (
              <div className="relative h-48 w-full overflow-hidden bg-gray-100">
                <Image 
                  src={typeof loc.image === 'string' ? loc.image : loc.image.url} 
                  alt={loc.name.vi}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
            )}

            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <h3 className="font-playfair text-xl font-bold text-ivy-primary">{loc.name.vi}</h3>
                {loc.mapUrl && (
                  <a 
                    href={loc.mapUrl} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="text-gray-400 hover:text-ivy-primary transition-colors p-1" 
                    title="Xem trên Google Maps"
                  >
                    <ExternalLink className="w-5 h-5" />
                  </a>
                )}
              </div>

              <div className="space-y-4 font-futura text-sm text-gray-600">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-ivy-gold flex-shrink-0 mt-0.5" />
                  <span>{loc.address.full.vi}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-ivy-gold flex-shrink-0" />
                  <a href={`tel:${loc.phone}`} className="hover:text-ivy-primary transition-colors">{loc.phone}</a>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-ivy-gold flex-shrink-0" />
                  <a href={`mailto:${loc.email}`} className="hover:text-ivy-primary transition-colors">{loc.email}</a>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-ivy-gold flex-shrink-0" />
                  <span>{loc.hours?.vi}</span>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-gray-100 flex gap-3">
                <Button 
                  className="flex-1 gap-2 bg-ivy-primary text-white hover:bg-ivy-primary/90"
                  onClick={() => openBooking(loc.id)}
                >
                  <Clock className="w-4 h-4" />
                  Đặt Lịch
                </Button>
                {loc.mapUrl && (
                  <Button 
                    variant="outline" 
                    className="flex-1 gap-2 text-ivy-primary border-ivy-primary hover:bg-ivy-primary hover:text-white"
                    onClick={() => window.open(loc.mapUrl, '_blank')}
                  >
                    <MapPin className="w-4 h-4" />
                    Chỉ đường
                  </Button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

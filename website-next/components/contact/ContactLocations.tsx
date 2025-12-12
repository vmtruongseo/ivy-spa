"use client";

import React from "react";
import { MapPin, Phone, Clock, Calendar, Navigation } from "lucide-react";
import { Location } from "@/types/location";
import { Button } from "@/components/ui/button";
import { useBooking } from "@/components/features/booking/BookingContext";
import { cn } from "@/lib/utils";

interface ContactLocationsProps {
  locations?: Location[];
  title?: string;
  description?: string;
}

export default function ContactLocations({ 
  locations = [],
  title = "{count} Chi Nhánh Tại Canada",
  description = "Tất cả chi nhánh đều được trang bị cơ sở vật chất hiện đại và đội ngũ chuyên gia giàu kinh nghiệm."
}: ContactLocationsProps) {
  const { openBooking } = useBooking();

  if (locations.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        Đang cập nhật thông tin chi nhánh...
      </div>
    );
  }

  return (
    <div className="space-y-8" id="branch-locations">
      <div>
        <h2 className="font-playfair text-3xl font-bold text-ivy-ink mb-3">
          {title.replace('{count}', locations.length.toString())}
        </h2>
        <p className="text-gray-600 font-futura">
          {description}
        </p>
      </div>

      <div className="space-y-6">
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
                  IVY Beauty & Spa - {typeof loc.name === 'string' ? loc.name : loc.name?.vi}
                </h3>

                <div className="space-y-3 font-futura text-sm text-gray-600">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-ivy-primary flex-shrink-0 mt-0.5" />
                    <span>{typeof loc.address?.full === 'string' ? loc.address.full : loc.address?.full?.vi}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="w-5 h-5 text-ivy-primary flex-shrink-0" />
                    <a href={`tel:${loc.phone}`} className="hover:text-ivy-primary transition-colors">{loc.phone}</a>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="w-5 h-5 text-ivy-primary flex-shrink-0 mt-0.5" />
                    <span>{typeof loc.hours === 'string' ? loc.hours : loc.hours?.vi}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-row md:flex-col gap-3 min-w-[140px]">
                {loc.mapUrl && (
                  <Button 
                    variant="outline" 
                    className="flex-1 gap-2 text-gray-600 border-gray-200 hover:border-ivy-primary hover:text-ivy-primary"
                    onClick={() => window.open(loc.mapUrl, "_blank")}
                  >
                    <Navigation className="w-4 h-4" />
                    Chỉ Đường
                  </Button>
                )}
                <Button 
                  className="flex-1 gap-2 bg-white text-ivy-primary border border-ivy-primary hover:bg-ivy-primary hover:text-white transition-colors"
                  onClick={() => openBooking(loc.id)}
                >
                  <Calendar className="w-4 h-4" />
                  Đặt Lịch
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
